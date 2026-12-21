# Develop and test locally

[All guides](README.md) · [Testing addresses](Setup.md#testing-addresses) · [[Editing]] · [[Setup]] · [[Deployment]]

Use Node.js 22.23.4 or newer and npm. From the repository root, run

```sh
npm ci
npx astro dev --background
npx astro dev status
```

Open the URL printed by Astro, usually `http://localhost:4321`. Use `npx astro dev logs` for problems and `npx astro dev stop` when done.

## Try Sveltia without production credentials

For the GitHub Pages preview, use [Sveltia CMS](https://vqeg.github.io/admin/). For a local test, open [the local editor](http://localhost:4321/admin/) in Chrome, adjusting the port to match Astro. Choose **Work with Local Repository** and grant access to the checkout root. Saving writes to that checkout. Check `git diff` and open a PR manually. A browser demo using the test repository has separate browser storage and cannot publish to GitHub or R2.

The [admin page](../src/pages/admin/index.astro) loads a pinned Sveltia release. Update the script version and the [configuration schema](../public/admin/config.yml) together. The toolbar uses `registerCustomPage`. The archive field link reads the editor route. The [preSave hook](../public/admin/file-managers.js) pins account IDs. Test all three integrations when upgrading.

## Run checks

```sh
npm run check
node --test archive-worker/*.test.mjs
npm run build
BASE_PATH=/test-vqeg npm run build
npx wrangler deploy --dry-run -c archive-worker/wrangler.jsonc
```

The build writes `dist/`. The subpath build catches broken internal links. The Worker tests simulate GitHub and storage. For local R2 testing, run `npx wrangler dev --local -c archive-worker/wrangler.jsonc` with a separate test OAuth app, local development secrets and a test meeting index. Do not bind a remote bucket for these tests.

## How the site fits together

Astro layouts in `src/layouts/` and components in `src/components/` render Markdown, MDX and JSON. [Content schemas](../src/content.config.ts) validate meeting data and project metadata. The [meeting index](../src/pages/meetings/archive.json.ts) combines published meetings and older archive headings. The project list reads status and categories from each project's frontmatter.

Three plugins in [src/remark](../src/remark/) transform page content.

- `archive-accordions.mjs` makes lists collapsible on the Meetings and Publications and Software pages.
- `rewrite-archive-urls.mjs` expands archive keys into public R2 URLs.
- `rewrite-root-urls.mjs` applies the base path to root-relative links.

The [Worker](../archive-worker/) handles GitHub sign-in, filters meeting assignments and reads or writes objects under a single meeting prefix. Its R2 binding can access the whole bucket. Review changes to its routing and authorization carefully.

[Deployment]: Deployment.md
[Editing]: Editing.md
[Setup]: Setup.md
