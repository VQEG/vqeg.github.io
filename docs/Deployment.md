# Publish and operate the site

[All guides](README.md) · [Testing addresses](Setup.md#testing-addresses) · [[Setup]] · [[Development]] · [[Archive]]

## Publish a website change

The [Pages workflow](../.github/workflows/deploy.yml) builds `master` and publishes it to GitHub Pages after a merge. Open [Pages deployments](https://github.com/VQEG/vqeg.github.io/actions/workflows/deploy.yml) and use **Actions → Deploy to GitHub Pages → Run workflow** to rebuild after changing a variable. Check the workflow result and the affected page. Revert a bad change through a PR.

Set these repository variables under [Actions variables](https://github.com/VQEG/vqeg.github.io/settings/variables/actions).

- `SITE_URL` is the website origin, initially `https://vqeg.github.io` and later `https://vqeg.org`.
- `BASE_PATH` is the optional path below the origin. Leave it empty for a root deployment.
- `ARCHIVE_URL` is the public R2 file origin. The default is the bucket's development URL. Match the Worker configuration when changing it.
- `PUBLIC_ARCHIVE_API` is the HTTPS origin of the file Worker, such as `https://vqeg-meeting-archive.vqeg.workers.dev`. Set it after testing the Worker. Unset it and rebuild to fall back to the static archive links. This does not disable direct access to the Worker.
- `PREVIEW_REDIRECT_URL` can point to `https://vqeg.org/` before cutover. The preview notice redirects after five seconds unless the visitor chooses to stay for that browser session. Preview pages use `noindex`. The notice does nothing on the target host.

## Release the file Worker

Website deployments do not deploy Worker code. Follow [[Setup]] for the initial secrets and hostname. Confirm the VQEG account and run

```sh
npx wrangler whoami
npx wrangler r2 bucket info vqeg-meeting-files
node --test archive-worker/*.test.mjs
npx wrangler deploy --dry-run -c archive-worker/wrangler.jsonc
npx wrangler deploy -c archive-worker/wrangler.jsonc
```

Check that the public file list at `/files/2027_05_ATT_USA` on the deployed Worker loads and that unsigned requests to the management API at `/manage/meetings` return 401. Open [Meeting File Management](https://vqeg-meeting-archive.vqeg.workers.dev/manage/) and check sign-in and sign-out. Verify an assigned host can manage a disposable file and that removing the published assignment takes effect in the same session. Use the previous Worker version for rollback if needed. Rolling back code does not restore deleted documents.

## Switch to vqeg.org

Keep the development addresses until cutover. The proposed Worker hosts are `auth.vqeg.org` for Additions and `archive.vqeg.org` for the file dashboard. Confirm them before changing the callbacks or contributor links.

Coordinate the switch with the DNS administrators. Confirm domain verification in the [organization Pages settings](https://github.com/organizations/VQEG/settings/pages) and review [GitHub's current DNS instructions](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).

Before changing DNS, agree on a switch time and a rollback contact with IT. Record the current DNS values, the last working Pages commit, Worker versions and callback URLs. Keep the existing site available through the transition. Compare the preview against the current website one last time, including the latest meeting files. Verify any redirects for old download links with IT.

1. Allow the new hostname in Sveltia Additions. If its Worker hostname changes, update `backend.base_url` and the GitHub App callback too.
2. Set `vqeg.org` in the [repository Pages settings](https://github.com/VQEG/vqeg.github.io/settings/pages). The Actions deployment does not need a `public/CNAME` file.
3. Point the apex A and AAAA records at GitHub Pages and the `www` CNAME at `vqeg.github.io`. Use DNS-only records. Check DNS and enable **Enforce HTTPS** after certificate issuance.
4. Set `SITE_URL` to `https://vqeg.org`, remove `PREVIEW_REDIRECT_URL` and rebuild. Update `MEETINGS_URL` on the Worker to the URL of the [published meeting index](https://vqeg.org/meetings/archive.json) and redeploy it. If the file Worker origin changes, also update the OAuth homepage and callback and `PUBLIC_ARCHIVE_API`.
5. Sign in with an admin password on the new CMS domain and save **Administration → Sign-In** there to register the new return URL. Test [Sveltia CMS](https://vqeg.org/admin/), sign-in at [Meeting File Management](https://archive.vqeg.org/manage/), public downloads from [Meetings](https://vqeg.org/meetings/), editor links and redirects before removing old hostnames. Check sibling project sites such as `/software-tools/`, `/doi/` and `/number-of-subjects/`. Those paths belong to other VQEG repositories and do not exist on the local server.
6. Replace testing links in the README and handbook with the verified public URLs. If the R2 download origin changes, update `ARCHIVE_URL` in both deployments and check previously shared links.

If the switch fails, coordinate with IT to restore the previous DNS records and confirm the old site serves HTTPS again. Restore the recorded Pages and Worker settings, callback URLs and preview redirect before redeploying the last working preview. Check any files published during the switch separately. A rollback of the website leaves R2 files unchanged.

Old Umbraco download URLs require separate redirect handling. See [[Archive]].

[Archive]: Archive.md
[Development]: Development.md
[Setup]: Setup.md
