import { test } from 'node:test';
import assert from 'node:assert/strict';
import { authenticate } from './auth.mjs';

const env = {
  GITHUB_CLIENT_ID: 'test-client',
  GITHUB_CLIENT_SECRET: 'test-secret',
  SESSION_SECRET: 'unit-test-secret'.repeat(3),
};
const origin = 'https://files.example.org';
const get = (path, cookie = '') => authenticate(new Request(origin + path, { headers: { cookie } }), env);
const firstCookie = (res) => res.headers.getSetCookie().at(-1).split(';')[0];

test('OAuth keeps the selected meeting, verifies state and PKCE, and stores only identity', async (t) => {
  const start = await get('/manage/?entry=in-person&next=https://other.example');
  const auth = new URL(start.headers.get('Location'));
  assert.equal(auth.origin, 'https://github.com');
  assert.equal(auth.searchParams.get('redirect_uri'), origin + '/manage/callback');
  assert.equal(auth.searchParams.get('code_challenge_method'), 'S256');
  assert(!auth.searchParams.has('scope'));
  const cookie = firstCookie(start);
  let requests = 0;
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    requests++;
    if (requests === 1) {
      assert.equal(String(url), 'https://github.com/login/oauth/access_token');
      const body = new URLSearchParams(options.body);
      assert.equal(body.get('client_secret'), env.GITHUB_CLIENT_SECRET);
      const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(body.get('code_verifier')));
      assert.equal(Buffer.from(hash).toString('base64url'), auth.searchParams.get('code_challenge'));
      return Response.json({ token_type: 'bearer', access_token: 'mock-token', scope: '' });
    }
    assert.equal(String(url), 'https://api.github.com/user');
    assert.equal(options.headers.Authorization, 'Bearer mock-token');
    return Response.json({ id: 123, login: 'example', type: 'User' });
  });
  const callback = '/manage/callback?code=test-code&iss=https%3A%2F%2Fgithub.com%2Flogin%2Foauth&state=';
  const wrongIssuer = callback.replace('github.com', 'other.example') + auth.searchParams.get('state');
  assert.equal((await get(wrongIssuer, cookie)).status, 401);
  assert.equal((await get(callback + 'wrong', cookie)).status, 401);
  assert.equal((await get(callback + auth.searchParams.get('state'))).status, 401);
  assert.equal(requests, 0);
  const result = await get(callback + auth.searchParams.get('state'), cookie);
  assert.equal(result.status, 303);
  assert.equal(result.headers.get('Location'), '/manage/?entry=in-person');
  const session = firstCookie(result);
  const user = await get('/manage/meetings', session);
  assert.equal(user.id, 123);
  assert.equal(user.username, 'example');
  assert.equal(user.access_token, undefined);
  assert.equal((await get('/manage/meetings', session + 'bad')).status, 401);
  assert.equal((await get('/manage/meetings', cookie.replace('login', 'session'))).status, 401);
  assert.equal(requests, 2);
  const logout = await authenticate(
    new Request(origin + '/manage/logout', { method: 'POST', headers: { cookie: session, origin } }),
    env
  );
  assert.match(logout.headers.get('Set-Cookie'), /session=;.*Max-Age=0/);
});
test('unconfigured or unauthenticated API requests fail closed', async () => {
  assert.equal((await authenticate(new Request(origin + '/manage/'), {})).status, 503);
  assert.equal((await get('/manage/meetings')).status, 401);
  assert.equal((await get('/manage/logout')).status, 403);
});
