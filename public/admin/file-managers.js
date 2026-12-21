// Bind public GitHub usernames to account IDs once, when an editor assigns them.
// Rebuilding the site must never transfer access to a recycled username.
globalThis.CMS.registerEventListener({
  name: 'preSave',
  handler: async ({ entry }) => {
    if (entry.get('collection') !== 'meetings') return;
    const data = entry.get('data');
    const { fileManagers = [], fileManagerIds } = data.toJS();
    const names = (fileManagers ?? []).map((login) => login.trim().toLowerCase());
    if (!names.length && !fileManagerIds) return;
    if (new Set(names).size !== names.length) throw Error('Remove duplicate GitHub usernames.');
    const ids = {};
    for (const name of names) {
      if (!/^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/.test(name)) throw Error('Enter a GitHub username without @.');
      if (fileManagerIds && Object.hasOwn(fileManagerIds, name)) {
        ids[name] = fileManagerIds[name];
        continue;
      }
      const result = await fetch('https://api.github.com/users/' + name, { redirect: 'error' });
      if (!result.ok) throw Error('Cannot verify GitHub user ' + name + '. Check the username and try again.');
      const user = await result.json();
      if (user.type !== 'User' || user.login.toLowerCase() !== name || !Number.isSafeInteger(user.id) || user.id <= 0)
        throw Error('Expected a personal GitHub account for ' + name + '.');
      ids[name] = user.id;
    }
    if (
      entry.get('newRecord') &&
      names.length &&
      !window.confirm('Give these GitHub users permission to manage files for the new meeting? ' + names.join(', '))
    )
      throw Error('Review file managers under Venue and host before saving.');
    if (!names.length) return data.delete('fileManagers').delete('fileManagerIds');
    return data.set('fileManagers', names).set('fileManagerIds', ids);
  },
});
