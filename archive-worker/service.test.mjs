import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handle } from './service.mjs';

const origin = 'https://files.example.org';
const a = '2027_05_ATT_USA',
  b = '2026_12_VQEG_online';
const env = {
  MEETINGS_URL: 'https://example.org/meetings/archive.json',
  ARCHIVE_URL: 'https://archive.example.org',
};
const users = { admin: { id: 1 }, chair: { id: 2 }, host: { id: 3 }, unknown: { id: 4 } };
const index = { admins: [1], chairs: [2], meetings: [{ archiveFolder: a, fileManagers: [3] }, { archiveFolder: b }] };
function request(user, path, method = 'GET', body, from = origin) {
  return handle(new Request(origin + path, { method, headers: { Origin: from }, body }), env, users[user], 'html');
}
test('meeting permissions apply to file management', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url) => {
    assert.equal(url, env.MEETINGS_URL);
    return Response.json(index);
  });
  for (const user of ['admin', 'chair', 'host']) {
    const { meetings: list, editor } = await (await request(user, '/manage/meetings')).json();
    assert.equal(editor, user === 'host' ? null : 'https://example.org/admin/');
    assert.deepEqual(
      list.map((m) => m.archiveFolder),
      user === 'host' ? [a] : [a, b]
    );
  }
  assert.equal((await request(null, '/manage')).status, 401);
  assert.deepEqual((await (await request('unknown', '/manage/meetings')).json()).meetings, []);
  assert.equal((await request('host', '/manage/files/' + b + '/slides.pdf', 'PUT')).status, 403);
  assert.equal(
    (await request('chair', '/manage/files/' + a + '/slides.pdf', 'DELETE', null, 'https://other.example')).status,
    403
  );
  assert.equal((await request('admin', '/manage/files/' + a + '/bad%2Fname.pdf', 'PUT')).status, 400);
  assert.equal((await request(null, '/files/' + a + '/slides.pdf', 'PUT')).status, 405);
  assert.equal((await request(null, '/files/1999_01_Other')).status, 404);
});
test('public listing follows R2 cursors and encodes filenames', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => Response.json(index));
  const ARCHIVE = {
    list: async ({ prefix, cursor }) => {
      assert.equal(prefix, 'meetings/' + a + '/');
      return { truncated: !cursor, cursor: 'next', objects: [{ key: prefix + (cursor ? '1 #.pdf' : '2.pdf') }] };
    },
  };
  const response = await handle(new Request(origin + '/files/' + a), { ...env, ARCHIVE }, null);
  assert.deepEqual(
    (await response.json()).map((f) => f.url),
    ['1%20%23.pdf', '2.pdf'].map((n) => env.ARCHIVE_URL + '/meetings/' + a + '/' + n)
  );
});
test('rename preserves the object, rejects collisions and refuses to delete a changed source', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => Response.json(index));
  const prefix = 'meetings/' + a + '/';
  const original = {
    body: new Uint8Array([0, 5, 255]),
    size: 3,
    httpEtag: '"abcd"',
    version: 'v1',
    customMetadata: { id: '10' },
    httpMetadata: { contentType: 'application/pdf' },
  };
  const objects = new Map([
    [prefix + 'old.pdf', original],
    [prefix + 'used.pdf', {}],
  ]);
  let concurrent = false;
  const ARCHIVE = {
    get: async (k) => objects.get(k),
    head: async (k) => objects.get(k),
    async put(k, body, options) {
      assert.equal(options.onlyIf.get('If-None-Match'), '*');
      if (objects.has(k)) return null;
      const copy = { ...options, body, size: body.length, version: 'v2' };
      objects.set(k, copy);
      if (concurrent) objects.set(prefix + 'old.pdf', { ...original, version: 'v3' });
      return copy;
    },
    delete: async (k) => objects.delete(k),
  };
  const rename = (name, etag = original.httpEtag) =>
    handle(
      new Request(origin + '/manage/files/' + a + '/old.pdf', {
        method: 'PATCH',
        headers: { Origin: origin, 'If-Match': etag },
        body: JSON.stringify({ name }),
      }),
      { ...env, ARCHIVE },
      users.host
    );
  assert.equal((await rename('../bad.pdf')).status, 400);
  assert.equal((await rename('new.zip')).status, 400);
  assert.equal((await rename('new.pdf', '"stale"')).status, 409);
  assert.equal((await rename('used.pdf')).status, 409);
  assert.equal(objects.get(prefix + 'old.pdf'), original);
  assert.equal((await rename('new #1.pdf')).status, 200);
  const saved = objects.get(prefix + 'new #1.pdf');
  for (const field of ['body', 'customMetadata', 'httpMetadata']) assert.deepEqual(saved[field], original[field]);
  assert(!objects.has(prefix + 'old.pdf'));
  objects.set(prefix + 'old.pdf', original);
  concurrent = true;
  assert.equal((await rename('other.pdf')).status, 409);
  assert.equal(objects.get(prefix + 'old.pdf').version, 'v3');
});

test('IDs survive renames, and permission changes apply within an existing session', async (t) => {
  let data = index;
  t.mock.method(globalThis, 'fetch', async () => Response.json(data));
  const call = (user) => handle(new Request(origin + '/manage/meetings'), env, user);
  const renamed = { id: 3, username: 'new-name' };
  assert.equal((await (await call(renamed)).json()).meetings.length, 1);
  assert.equal((await (await call({ id: 42, username: 'host' })).json()).meetings.length, 0);
  data = { ...index, meetings: [{ archiveFolder: a, fileManagers: [] }] };
  assert.equal((await (await call(renamed)).json()).meetings.length, 0);
  for (const method of ['GET', 'PUT', 'PATCH', 'DELETE'])
    assert.equal((await request('host', '/manage/files/' + a + '/file.pdf', method)).status, 403);
});
