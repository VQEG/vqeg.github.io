import { SignJWT, jwtVerify } from 'jose';
import * as oauth from 'oauth4webapi';

const github = {
  issuer: 'https://github.com/login/oauth',
  authorization_endpoint: 'https://github.com/login/oauth/authorize',
  token_endpoint: 'https://github.com/login/oauth/access_token',
};
const flow = '__Host-vqeg-login';
const session = '__Host-vqeg-session';
const callback = '/manage/callback';
const headers = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' };
const cookie = (key, value, seconds) => `${key}=${value}; Path=/; Max-Age=${seconds}; Secure; HttpOnly; SameSite=Lax`;

function redirect(url, cookies) {
  const h = new Headers({ ...headers, Location: url });
  for (const item of cookies) h.append('Set-Cookie', item);
  return new Response(null, { status: 303, headers: h });
}

// Separate cookie purposes and Worker origins. No GitHub token is stored in either cookie.
export async function authenticate(request, env) {
  const url = new URL(request.url);
  const { origin, pathname } = url;
  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET || !(env.SESSION_SECRET?.length >= 32))
    return new Response('GitHub sign-in has not been configured.', { status: 503, headers });
  const key = new TextEncoder().encode(env.SESSION_SECRET);
  const client = { client_id: env.GITHUB_CLIENT_ID };
  const sign = (purpose, data, lifetime) =>
    new SignJWT(data)
      .setProtectedHeader({ alg: 'HS256' })
      .setAudience(purpose)
      .setIssuer(origin)
      .setIssuedAt()
      .setExpirationTime(lifetime)
      .sign(key);
  async function read(purpose) {
    const value = request.headers
      .get('Cookie')
      ?.split(/;\s*/)
      .find((c) => c.startsWith(purpose + '='))
      ?.slice(purpose.length + 1);
    if (!value) return;
    try {
      const { payload } = await jwtVerify(value, key, {
        algorithms: ['HS256'],
        audience: purpose,
        issuer: origin,
        requiredClaims: ['exp'],
      });
      return payload;
    } catch {
      return;
    }
  }
  if (pathname === '/manage/logout') {
    if (request.method !== 'POST' || request.headers.get('Origin') !== origin)
      return new Response('Invalid sign-out request.', { status: 403 });
    return redirect('/manage/signed-out', [cookie(session, '', 0), cookie(flow, '', 0)]);
  }
  if (pathname === '/manage/signed-out')
    return new Response('Signed out. <a href="/manage/">Sign in with GitHub</a>', {
      headers: { ...headers, 'Content-Type': 'text/html; charset=utf-8' },
    });
  if (pathname === callback) {
    const login = await read(flow);
    const failure = () =>
      new Response('GitHub sign-in failed. <a href="/manage/">Try again</a>', {
        status: 401,
        headers: { ...headers, 'Content-Type': 'text/html; charset=utf-8', 'Set-Cookie': cookie(flow, '', 0) },
      });
    if (!login || request.method !== 'GET') return failure();
    try {
      const params = oauth.validateAuthResponse(github, client, url, login.state);
      const response = await oauth.authorizationCodeGrantRequest(
        github,
        client,
        oauth.ClientSecretPost(env.GITHUB_CLIENT_SECRET),
        params,
        origin + callback,
        login.verifier
      );
      const tokens = await oauth.processAuthorizationCodeResponse(github, client, response);
      const userResponse = await fetch('https://api.github.com/user', {
        redirect: 'manual',
        headers: {
          Authorization: 'Bearer ' + tokens.access_token,
          'User-Agent': 'vqeg-meeting-files',
          Accept: 'application/vnd.github+json',
        },
      });
      if (!userResponse.ok) return failure();
      const { id, login: username, type } = await userResponse.json();
      if (!Number.isSafeInteger(id) || id <= 0 || type !== 'User' || !username) return failure();
      const signed = await sign(session, { id, username }, '1h');
      return redirect('/manage/' + login.search, [cookie(flow, '', 0), cookie(session, signed, 3600)]);
    } catch {
      return failure();
    }
  }
  const user = await read(session);
  if (user) return user;
  if (request.method !== 'GET' || !['/manage', '/manage/'].includes(pathname))
    return new Response('Session expired. Reload to sign in.', { status: 401, headers });
  const state = oauth.generateRandomState();
  const verifier = oauth.generateRandomCodeVerifier();
  const authorize = new URL(github.authorization_endpoint);
  authorize.search = new URLSearchParams({
    client_id: client.client_id,
    redirect_uri: origin + callback,
    state,
    code_challenge: await oauth.calculatePKCECodeChallenge(verifier),
    code_challenge_method: 'S256',
  });
  const search = new URLSearchParams();
  const entry = url.searchParams.get('entry');
  if (entry && entry.length <= 256) search.set('entry', entry);
  if (url.searchParams.has('new')) search.set('new', '1');
  const signed = await sign(flow, { state, verifier, search: search.size ? '?' + search : '' }, '10m');
  return redirect(authorize.href, [cookie(flow, signed, 600)]);
}
