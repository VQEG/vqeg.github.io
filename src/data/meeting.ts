import { z } from 'astro/zod';

const githubLogin = z.string().regex(/^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/);
export const accounts = z.record(githubLogin, z.number().int().positive());
const link = z.url({ protocol: /^https?$/ });
export const callSchema = z.object({ title: z.string().min(1), date: z.iso.date(), url: link });
const optionalLink = link.nullish().or(z.literal(''));
export const meetingSchema = z
  .object({
    title: z.string().min(1),
    start: z.iso.date(),
    end: z.iso.date(),
    format: z.enum(['Online', 'In person', 'Hybrid']),
    host: z.string().nullish(),
    location: z.string().nullish(),
    address: z.string().nullish(),
    organizer: z.string().nullish(),
    contact: z.email(),
    fileManagers: z.array(githubLogin).nullish(),
    fileManagerIds: accounts.nullish(),
    registration: optionalLink,
    submissions: optionalLink,
    schedule: optionalLink,
    minutes: optionalLink,
    archiveFolder: z.string().regex(/^[0-9]{4}_(?:0[1-9]|1[0-2])_[A-Za-z]+(?:_[A-Za-z]+)*$/),
    source: z.string().nullish(),
  })
  .refine(
    ({ fileManagers, fileManagerIds }) => {
      const names = fileManagers ?? [];
      const ids = fileManagerIds ?? {};
      return (
        names.length === Object.keys(ids).length &&
        new Set(names).size === names.length &&
        names.every((name) => Object.hasOwn(ids, name)) &&
        new Set(Object.values(ids)).size === names.length
      );
    },
    {
      message:
        'Each file manager must have a unique, matching GitHub ID. Save the meeting in Sveltia to resolve usernames.',
      path: ['fileManagers'],
    }
  )
  .refine(({ start, end }) => end >= start, {
    message: 'The end date must be on or after the start date.',
    path: ['end'],
  });

const dates = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export function meetingDates(start: string, end = start) {
  return dates.formatRange(new Date(start), new Date(end));
}
