// The December folder was already published when the host named the NTIA archive.
export function legacyKey(key) {
  return key
    .replace(/^meetings\/2026_12_VQEG_online\//, 'meetings/2026_12_RISE_Online/')
    .replace(
      'meetings/2008_03_NTT_Japan/Test Lab Report Template.doc',
      'meetings/2008_03_NTT_Japan/Test%20Lab%20Report%20Template.doc'
    );
}

// Umbraco emitted unescaped &, + and # in some filenames. Read the full
// filename up to pageId before decoding and match only published files.
export function lookupDownload(query, keys) {
  const params = new URLSearchParams(query);
  const page = params.get('pageId');
  const prefix = page === '1669' ? 'meetings' : page === '5448' || page === '5484' ? 'publications' : null;
  if (!prefix) return;
  const raw = query.match(/[?&]filename=(.*?)(?:&pageId=|&m=|$)/)?.[1];
  if (!raw) return;
  const directory = params.get('directory');
  const names = [
    params.get('filename'),
    new URLSearchParams('f=' + raw.replaceAll('&', '%26').replaceAll('+', '%2B')).get('f'),
    raw,
  ];
  return keys.find((key) => names.some((name) => legacyKey(key) === `${prefix}/${directory}/${name}`));
}
