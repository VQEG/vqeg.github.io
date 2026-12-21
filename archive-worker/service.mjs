import { archiveFileUrl } from '../src/remark/rewrite-archive-urls.mjs';

const error = (status, message) => new Response(message, { status });
const folderPattern = /^[0-9]{4}_(0[1-9]|1[0-2])_[A-Za-z0-9_-]+$/;
const allowedFile =
  /^[^./\\\p{Cc}][^/\\\p{Cc}]{0,199}\.(pdf|pptx?|docx?|xlsx?|csv|txt|zip|odp|odt|ods|mp4|webm|mov|png|jpe?g)$/iu;
const maxBytes = 100 * 1024 * 1024;

async function list(env, prefix) {
  const files = [];
  let cursor;
  do {
    const page = await env.ARCHIVE.list({ prefix, delimiter: '/', cursor });
    for (const obj of page.objects) {
      const name = obj.key.slice(prefix.length);
      if (name && !name.startsWith('.') && !name.includes('/'))
        files.push({ name, size: obj.size, etag: obj.httpEtag, url: archiveFileUrl(env.ARCHIVE_URL, obj.key) });
    }
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
  return files.sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }));
}

export async function handle(request, env, user, dashboard) {
  const { pathname, origin } = new URL(request.url);
  const admin = pathname.startsWith('/manage');
  const method = request.method;
  const headers = { 'Cache-Control': 'no-store' };
  const json = (data) => Response.json(data, { headers });
  if (admin) {
    if (!Number.isSafeInteger(user?.id) || user.id <= 0) return error(401, 'Sign in required.');
    if (method !== 'GET' && request.headers.get('Origin') !== origin) return error(403, 'Invalid origin.');
  } else {
    if (method !== 'GET') return error(405, 'Read only.');
    headers['Access-Control-Allow-Origin'] = '*';
  }
  const route = pathname.match(/^\/(?:manage\/)?files\/([^/]+)(?:\/([^/]+))?$/);
  if (!route && !(admin && ['/manage', '/manage/', '/manage/meetings'].includes(pathname)))
    return error(404, 'Unknown route.');
  if (admin && !route && pathname !== '/manage/meetings' && method === 'GET') {
    return new Response(dashboard, {
      headers: {
        ...headers,
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Security-Policy':
          "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
      },
    });
  }
  // Check the published assignments on every request, including in an existing session.
  const source = await fetch(env.MEETINGS_URL, { redirect: 'manual', cache: 'no-store' });
  if (!source.ok) throw new Error('Meeting index unavailable');
  const index = await source.json();
  const chair = admin && [index.admins, index.chairs].some((ids) => Array.isArray(ids) && ids.includes(user.id));
  const meetings = index.meetings.filter(
    (m) =>
      folderPattern.test(m.archiveFolder) &&
      (!admin || chair || (Array.isArray(m.fileManagers) && m.fileManagers.includes(user.id)))
  );
  if (admin && route && !meetings.some((m) => m.archiveFolder === route[1])) return error(403, 'Meeting not assigned.');
  if (!route) {
    if (method !== 'GET') return error(405, 'Read only.');
    const editor = chair ? new URL('../admin/', env.MEETINGS_URL).href : null;
    return json({ meetings, editor, username: user.username });
  }
  const [, folder, encoded] = route;
  if (!meetings.some((m) => m.archiveFolder === folder)) return error(404, 'Unknown meeting.');
  const prefix = 'meetings/' + folder + '/';
  if (method === 'GET' && !encoded) return json(await list(env, prefix));
  if (!admin || !encoded || !['PUT', 'PATCH', 'DELETE'].includes(method)) return error(405, 'Invalid operation.');
  let name;
  try {
    name = decodeURIComponent(encoded);
  } catch {
    return error(400, 'Invalid filename.');
  }
  if (!allowedFile.test(name)) return error(400, 'Unsupported filename or file type.');
  const key = prefix + name;
  const etag = request.headers.get('If-Match');
  const conflict = () => error(409, 'File changed or already exists. Refresh the list and try again.');
  if (method === 'PATCH') {
    const next = (await request.json().catch(() => null))?.name;
    if (
      typeof next !== 'string' ||
      next.trim() !== next ||
      !allowedFile.test(next) ||
      next === name ||
      next.split('.').pop().toLowerCase() !== name.split('.').pop().toLowerCase()
    )
      return error(400, 'Choose a different filename with the same extension.');
    if (!etag) return conflict();
    const original = await env.ARCHIVE.get(key);
    if (!original || original.httpEtag !== etag) return conflict();
    const target = prefix + next;
    // R2 has no atomic rename. Never overwrite another upload, and keep both if the source changed.
    const copy = await env.ARCHIVE.put(target, original.body, {
      onlyIf: new Headers({ 'If-None-Match': '*' }),
      httpMetadata: original.httpMetadata,
      customMetadata: original.customMetadata,
    });
    if (!copy) return error(409, 'A file with that name already exists.');
    if (
      copy.size !== original.size ||
      (await env.ARCHIVE.head(key))?.version !== original.version ||
      (await env.ARCHIVE.head(target))?.version !== copy.version
    )
      return error(409, 'A file changed during rename. Refresh and check both names.');
    try {
      await env.ARCHIVE.delete(key);
    } catch {
      return error(503, 'The new copy was saved. Refresh and check whether the original still exists.');
    }
    return json({ url: archiveFileUrl(env.ARCHIVE_URL, target) });
  }
  if (method === 'DELETE') {
    if (!etag || (await env.ARCHIVE.head(key))?.httpEtag !== etag) return conflict();
    await env.ARCHIVE.delete(key);
    return new Response(null, { status: 204 });
  }
  const length = Number(request.headers.get('Content-Length'));
  if (!request.body || !Number.isSafeInteger(length) || length <= 0 || length > maxBytes)
    return error(413, 'Choose a non-empty file up to 100 MiB.');
  if (etag && !/^"[a-f0-9-]+"$/i.test(etag)) return conflict();
  const saved = await env.ARCHIVE.put(key, request.body, {
    onlyIf: new Headers(etag ? { 'If-Match': etag } : { 'If-None-Match': '*' }),
    httpMetadata: {
      contentType: 'application/octet-stream',
      contentDisposition: 'attachment',
      cacheControl: 'no-cache',
    },
  });
  return saved ? json({ url: archiveFileUrl(env.ARCHIVE_URL, key) }) : conflict();
}
