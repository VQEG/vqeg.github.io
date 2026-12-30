import { hostname } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import { unified } from '@astrojs/markdown-remark';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import compress from 'astro-compress';
import archiveAccordions from './src/remark/archive-accordions.mjs';
import rewriteArchiveUrls, { defaultArchiveUrl } from './src/remark/rewrite-archive-urls.mjs';
import rewriteRootUrls from './src/remark/rewrite-root-urls.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const site = process.env.SITE_URL || 'http://localhost:4321';
const configuredBase = process.env.BASE_PATH?.trim().replace(/^\/+|\/+$/g, '');
const base = configuredBase ? `/${configuredBase}` : undefined;
// Public base URL of the R2 bucket with the meeting and publication files
const archiveUrl = process.env.ARCHIVE_URL || defaultArchiveUrl;
const withBase = (pathname: string) => `${base ?? ''}${pathname}`;

export default defineConfig({
  site,
  base,
  output: 'static',
  server: {
    host: true,
    allowedHosts: [hostname()],
  },
  markdown: {
    processor: unified({
      remarkPlugins: [
        archiveAccordions,
        [rewriteArchiveUrls, { archiveUrl }],
        [rewriteRootUrls, { base: base ?? '/' }],
      ],
    }),
  },
  redirects: {
    '/vqeg-home': withBase('/'),
    '/projects-home': withBase('/projects'),
    '/projects/audiovisual-quality-integration-avhd-av-project': withBase('/projects/audiovisual-quality-integration/'),
    '/meetings-home': withBase('/meetings'),
    '/meetings-home/meeting-files': withBase('/meetings/#meeting-files'),
    '/meetings-home/vqeg-meeting-information': withBase('/meetings/in-person/'),
    '/meetings-home/vqeg-meeting-virtual': withBase('/meetings/virtual/'),
    '/publications-and-software/publications': withBase('/publications-and-software/#vqeg-publication-archives'),
    '/vqeg/publications-software-and-datasets.aspx': withBase('/publications-and-software'),
  },
  integrations: [
    mdx(),
    sitemap({ filter: (url) => !new URL(url).pathname.endsWith('/umbraco/surface/FolderList/GetFile/') }),
    compress({
      CSS: { csso: false, lightningcss: { minify: true } },
      HTML: { 'html-minifier-terser': { removeAttributeQuotes: false } },
      Image: false,
      JavaScript: true,
      SVG: false,
      Logger: 1,
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        '~': path.resolve(__dirname, './src'),
      },
    },
  },
});
