# Edit website content

[All guides](README.md) · [Testing addresses](Setup.md#testing-addresses) · [[Projects]] · [[Meetings]] · [[Development]]

Open [Sveltia CMS](https://vqeg.github.io/admin/), the website’s content management system, and sign in with GitHub. You need an editor account. See [[Access]] if you need an invitation. To upload slides, go straight to [Meeting File Management](https://vqeg-meeting-archive.vqeg.workers.dev/manage/) and follow [[Files]].

1. Choose a collection, which is a group of similar pages or entries. Open the entry you want to change, edit the fields and save a draft.
2. Open the proposed change under GitHub [pull requests](https://github.com/VQEG/vqeg.github.io/pulls). Check the text and the settings at the top of the file, called frontmatter.
3. Wait for **Check** and **Build** to pass. Regular editors need one approval. If GitHub requests a code owner, ask that person or team to review. General chairs can merge any pull request in GitHub without waiting for approval. See [[Access]].
4. Follow the build under [Pages deployments](https://github.com/VQEG/vqeg.github.io/actions/workflows/deploy.yml). When it finishes, open the edited page on the [VQEG website](https://vqeg.github.io/) and check the result.

## Find the right field

- **Website pages → Homepage** contains separate tabs for the welcome text, partners, meeting links, vision, mission and site identity. The values live in `src/data/home.json`.
- **Calls and meeting information → Conference calls** contains the date, group and join URL for each call. The homepage and Qualinet share `src/data/calls.json`.
- **Calls and meeting information** also contains the meeting introduction and host guidance. Use **Meetings** for individual events and file manager assignments.
- **Projects** contains project pages, statuses and categories. **Website pages → Projects overview** contains section introductions and external links.
- **Website pages** also covers About, Board, Email Reflectors, outreach and datasets.

## Edit Markdown and MDX

Use headings, paragraphs, links and lists. Source mode protects embedded HTML and MDX. Keep imports, components, attributes and the original `source` field intact. Sveltia previews do not render all Astro components or archive processing. Check the built page for substantial changes.

For edits directly in Git, work on a branch and open a PR against `master`. Most URLs match the files under `src/data/page/`. For example, `projects/qah.mdx` publishes at `/projects/qah`. A page starts with frontmatter.

```mdx
---
title: 'Example page'
---

## First section

Write the page here.
```

Shared text under `src/data/sections/` has no URL of its own. The meeting introduction and details use `meeting-intro.md` and `meeting-details.md`. Qualinet uses `qualinet-intro.md` and `qualinet-venues.md` before the shared schedule. Its remaining text is in `page/projects/qualinet-vqeg.mdx`.

Keep small images and downloads in `public/media/` and link to them as `/media/folder/filename.jpg`. For presentations and publications, see [[Archive]].

[Access]: Access.md
[Files]: Files.md
[Archive]: Archive.md
[Development]: Development.md
[Meetings]: Meetings.md
[Projects]: Projects.md
