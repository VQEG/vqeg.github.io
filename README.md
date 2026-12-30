# VQEG website

[Astro](https://astro.build/) builds the [VQEG website](https://vqeg.github.io/) from Markdown, MDX and JSON files in [src/data](src/data/). Page templates and shared components turn that content into static HTML. Whenever a change lands on `master`, GitHub Actions rebuilds the site and publishes it to GitHub Pages.

Meeting documents live in Cloudflare R2. Each meeting page asks a Cloudflare Worker for the files in its archive folder, so a host can publish slides without rebuilding the site.

## Contribute

During testing, use the [GitHub Pages and Cloudflare addresses](docs/Setup.md#testing-addresses).

- **[Sveltia CMS](https://vqeg.github.io/admin/)** is the content management system, a browser editor for website text, projects, calls and meeting details. Editors can also assign meeting hosts. Edits become GitHub pull requests. Regular editors need one approval. General chairs can merge after the automated checks pass.
- **[Meeting File Management](https://vqeg-meeting-archive.vqeg.workers.dev/manage/)** lets hosts and chairs publish presentations, minutes and other documents. Sign in with GitHub and select a meeting. Files become public immediately. Hosts only need this tool.

Start with the [documentation index](docs/README.md).

- [Edit pages and projects](docs/Editing.md)
- [Run a meeting from registration through handover](docs/MeetingPlaybook.md)
- [Create a meeting and assign hosts](docs/Meetings.md)
- [Upload or manage meeting files](docs/Files.md)
- [Manage access](docs/Access.md) and [set up the services](docs/Setup.md)
- [Develop locally](docs/Development.md) and [deploy the site](docs/Deployment.md)
- [Switch to vqeg.org and verify the cutover](docs/Deployment.md#switch-to-vqegorg)

## Local preview

Use Node.js 22.23.4 or newer. From the repository root, run

```sh
npm ci
npx astro dev --background
```

Open the URL Astro prints. Run `npx astro dev stop` when finished.
