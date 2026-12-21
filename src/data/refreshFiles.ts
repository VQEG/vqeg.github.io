export async function refreshFiles(container: HTMLElement, api: string, folder: string) {
  const fallback = container.querySelector('[data-list], ul');
  if (!fallback) return;
  container.querySelector('[data-list-error]')?.remove();
  try {
    const response = await fetch(`${api.replace(/\/$/, '')}/files/${encodeURIComponent(folder)}`, {
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error();
    const files: { name: string; url: string }[] = await response.json();
    if (!Array.isArray(files)) throw new Error();
    const list = document.createElement(files.length ? 'ul' : 'p');
    list.dataset.list = '';
    if (!files.length) list.textContent = 'No files published yet.';
    for (const file of files) {
      const link = document.createElement('a');
      if (new URL(file.url).protocol !== 'https:') throw new Error();
      link.href = file.url;
      link.textContent = file.name;
      const item = document.createElement('li');
      item.append(link);
      list.append(item);
    }
    fallback.replaceWith(list);
  } catch {
    const note = document.createElement('p');
    note.dataset.listError = '';
    note.textContent = 'Live listing unavailable. This list may be out of date.';
    fallback.after(note);
  }
}
