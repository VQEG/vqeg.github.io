# VQEG website

The [VQEG website](https://vqeg.github.io/) has two tools for contributors. During testing we use GitHub Pages and Cloudflare development addresses. Check [testing availability](docs/Setup.md#testing-addresses) before signing in.

- **[Sveltia CMS](https://vqeg.github.io/admin/)** is the content management system, a browser editor for website text, projects, calls and meeting details. Editors can also assign meeting hosts. Changes go through review before they appear on the website.
- **[Meeting File Management](https://vqeg-meeting-archive.vqeg.workers.dev/manage/)** lets hosts and chairs publish presentations, minutes and other documents. Sign in with GitHub and select a meeting. Files become public immediately. Hosts only need this tool.

Start with the [documentation index](docs/README.md).

- [Edit pages and projects](docs/Editing.md)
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
