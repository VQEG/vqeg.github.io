import { meetingSchema } from './data/meeting';
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const pageCollection = defineCollection({
  loader: glob({ pattern: ['**/*.md', '**/*.mdx'], base: 'src/data/page' }),
  schema: z.object({
    title: z.string(),
    source: z.string().optional(),
    status: z.enum(['active', 'completed', 'dormant']).optional(),
    categories: z
      .array(z.enum(['Subjective Methods', 'Objective Metrics', 'Industry and Applications', 'Support and Outreach']))
      .nullish(),
    listingLabel: z.string().nullish(),
    fullName: z.string().nullish(),
    order: z.number().int().positive().nullish(),
    note: z.string().nullish(),
    reference: z.string().nullish(),
    referenceUrl: z.url({ protocol: /^https?$/ }).nullish(),
  }),
});

export const collections = {
  page: pageCollection,
  meeting: defineCollection({ loader: glob({ pattern: '*.md', base: 'src/data/meetings' }), schema: meetingSchema }),
};
