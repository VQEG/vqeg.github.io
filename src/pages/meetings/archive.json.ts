import roles from '~/data/file-roles.json';
import { accounts } from '~/data/meeting';
import { getCollection, getEntry } from 'astro:content';

// Only meetings published on the website can be selected in the upload dashboard.
export async function GET() {
  const folders = new Set<string>();
  const meetings: { title: string; start: string; archiveFolder: string; entry?: string; fileManagers?: number[] }[] = (
    await getCollection('meeting')
  ).map(({ filePath, id, data: { title, start, archiveFolder, fileManagerIds } }) => {
    const key = archiveFolder.toLowerCase();
    if (folders.has(key))
      throw new Error(`Duplicate archive folder: ${archiveFolder}. Choose a new folder for the copied meeting.`);
    folders.add(key);
    return {
      title,
      start,
      archiveFolder,
      fileManagers: Object.values(fileManagerIds ?? {}),
      entry: filePath?.split('/').pop()?.replace(/\.md$/, '') ?? id,
    };
  });
  // Older meetings have only a dated folder heading in the file archive.
  const archive = await getEntry('page', 'meetings');
  if (!archive?.body) throw new Error('Meeting archive missing');
  for (const [, archiveFolder, year, month, label] of archive.body.matchAll(
    /^### ((\d{4})_(0[1-9]|1[0-2])_([A-Za-z0-9_-]+))\s*$/gm
  )) {
    const key = archiveFolder.toLowerCase();
    if (folders.has(key)) continue;
    folders.add(key);
    meetings.push({ archiveFolder, start: year + '-' + month, title: label.replaceAll('_', ' ') });
  }
  return Response.json({
    admins: Object.values(accounts.parse(roles.admins)),
    chairs: Object.values(accounts.parse(roles.chairs)),
    meetings: meetings.sort((a, b) => b.start.localeCompare(a.start)),
  });
}
