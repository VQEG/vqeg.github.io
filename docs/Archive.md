# Maintain the file archive

[All guides](README.md) · [Testing addresses](Setup.md#testing-addresses) · [[Files]] · [[Meetings]] · [[Deployment]]

Use [Meeting File Management](https://vqeg-meeting-archive.vqeg.workers.dev/manage/) for routine work. Use the manual workflow for publications, bulk transfers and meeting uploads before the dashboard goes live.

## Storage and links

The original website ran on Umbraco at NTIA/ITS. Its meeting and publication files moved to the VQEG Cloudflare R2 bucket `vqeg-meeting-files`. Keep the existing paths.

- Meeting files use `meetings/<archiveFolder>/<filename>`.
- Publications use `publications/<folder>/<filename>`.

For manual uploads, an administrator can upload a few files in the [Cloudflare dashboard](https://dash.cloudflare.com/) under **R2**. Confirm that the object opens at the public archive origin. Update the static links in [meetings.mdx](../src/data/page/meetings.mdx) or [publications-and-software.mdx](../src/data/page/publications-and-software.mdx). These links provide a fallback when a live listing is unavailable. After a rename or deletion, update those links and check [Meetings](https://vqeg.github.io/meetings/) or [Publications and software](https://vqeg.github.io/publications-and-software/).

```md
### 2026_05_AGH_Poland

- [Welcome slides.pptx](archive:meetings/2026_05_AGH_Poland/Welcome%20slides.pptx) (3.1 MB)
```

Use a level-three heading followed by a list. The site turns these into collapsible sections. Meeting headings match the R2 folder exactly and start with year and month. Keep older entries first in the source so the site displays newer meetings first. Use `%20` for spaces, `%28` for opening parentheses and `%29` for closing parentheses in file paths. The build expands `archive:` using `ARCHIVE_URL`.

## Bulk operations

The [migration script](../scripts/archive-to-r2.mjs) documents the environment and commands. Install rclone and use bucket-scoped credentials. Set `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID` and `R2_SECRET_ACCESS_KEY` outside Git. Set `ARCHIVE_DIR` to the local mirror directory. Keep the bucket layout under `$ARCHIVE_DIR/files/`.

- `node scripts/archive-to-r2.mjs download` downloads linked files from Umbraco while the old server remains accessible.
- `node scripts/archive-to-r2.mjs upload` copies the local mirror to R2. Review local files first because they can replace remote copies.
- `node scripts/archive-to-r2.mjs verify` compares the mirror with the bucket.
- `node scripts/archive-to-r2.mjs links` reports static archive links missing from R2.

Read-only access suffices for verification. Uploads require write access. Do not use the historical mirror as an automatic restore source after hosts have changed files.

## Legacy links

The [legacy download page](../src/pages/umbraco/surface/FolderList/GetFile.astro) handles links to `/umbraco/surface/FolderList/GetFile` in a browser. It matches the directory and filename against the two static archive lists. Page ID 1669 selects meetings. Both 5448 and 5484 select publications. Unknown links and visitors without JavaScript get links to both archives. Automated download clients still need a direct file URL or an HTTP redirect at the edge.

Keep [the filename mapping](../src/remark/legacy-archive.mjs) in sync with the importer. NTIA used `2026_12_RISE_Online` for the meeting already published as `2026_12_VQEG_online`. The 2008 Word template contained literal `%20` sequences on the old server. R2 uses spaces.

The April 2005 NTT proposal still returned an error on 30 December 2026. Keep it marked unavailable until a copy is recovered. Exclude registration lists from public uploads as described in [[Files]].

[Deployment]: Deployment.md
[Files]: Files.md
[Meetings]: Meetings.md
