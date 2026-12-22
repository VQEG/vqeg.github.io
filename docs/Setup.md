# Set up the website and sign-in

[All guides](README.md) · [[Access]] · [[Development]] · [[Deployment]]

Editors use [Sveltia CMS](https://vqeg.github.io/admin/), the content management system, to change what appears on the [VQEG website](https://vqeg.github.io/). Hosts use [Meeting File Management](https://vqeg-meeting-archive.vqeg.workers.dev/manage/) to publish documents for an existing meeting. Both tools use GitHub sign-in, but a host can upload slides without permission to edit the website.

## Testing addresses

The [GitHub Pages preview](https://vqeg.github.io/) is online. Choose **Stay on preview** if the preview offers to redirect you to the current website.

**Testing uses the real repository and public archive.** Complete the sign-in steps below before inviting editors and hosts. A merged edit updates the preview. Uploads and deletions affect the shared archive immediately, including files linked from other sites. Use a disposable document with a unique filename for tests. See [[Archive]] for manual uploads.

- GitHub Pages serves the [public meeting pages](https://vqeg.github.io/meetings/), [website editor](https://vqeg.github.io/admin/) and [published meeting index](https://vqeg.github.io/meetings/archive.json). The index tells the file dashboard which GitHub accounts can manage each archive folder.
- Sveltia Additions at `https://sveltia-cms-additions.vqeg.workers.dev` handles editor sign-in and connects the editor to GitHub through a GitHub App. Users start in Sveltia. The Additions address goes in the editor configuration.
- The archive Worker at `https://vqeg-meeting-archive.vqeg.workers.dev/manage/` serves the file dashboard and lists files for the public website. Cloudflare R2 stores the documents. The [R2 development origin](https://pub-92a02ae455b849f6b7d7ef6ec43e58b9.r2.dev/) in `ARCHIVE_URL` serves individual files. Append the object path to download one.

```mermaid
flowchart TD
    subgraph Browser["Local browser"]
        CMS["Editor · Sveltia CMS"]
        Dashboard["Host · File dashboard"]
        Site["Visitor · Meeting page"]
    end
    subgraph GH["GitHub"]
        Repo["Website repository"]
        Build["Actions · Astro build"]
        Pages["Pages · Website, CMS<br/>and meeting index"]
        Login["GitHub sign-in"]
        Repo -->|Merge to master| Build --> Pages
    end
    subgraph CF["Cloudflare"]
        Auth["Sveltia Additions Worker"]
        Worker["Archive Worker"]
        R2[("R2 · Meeting files")]
        Worker -->|List and manage files| R2
    end
    CMS -->|Load editor| Pages
    CMS -->|Sign in and save drafts| Auth
    Auth --> Login
    Auth -->|GitHub App| Repo
    Dashboard -->|Sign in and manage files| Worker
    Worker --> Login
    Worker -->|Check assignments| Pages
    Site -->|Load page| Pages
    Site -->|List files| Worker
    Site -->|Download| R2
```

## From sign-in to publication

An editor can schedule a meeting and assign a host in one change. The host can begin uploading once the new meeting index is live. A visitor can then see the files without signing in. The sequence below shows the first sign-in for each contributor.

```mermaid
sequenceDiagram
    box transparent Local browser
        participant E as Sveltia CMS
        participant H as File dashboard
    end
    box transparent Cloudflare
        participant C as Additions
        participant W as Archive Worker
        participant R as R2
    end
    box transparent GitHub
        participant G as GitHub
        participant P as Pages
    end
    E->>P: Open the editor
    P-->>E: Load Sveltia CMS
    E->>C: Sign in with GitHub
    C->>G: Request sign-in
    G-->>C: Return identity
    C-->>E: Allow editing based on CMS role
    opt Editor assigns a new host
        E->>G: Look up the GitHub username
        G-->>E: Return stable account ID
    end
    E->>C: Save the meeting draft
    C->>G: Submit the change for review
    Note over G,P: Merge to master after checks<br/>and any required review
    G->>P: Actions publishes the site<br/>and meeting index
    H->>W: Open the dashboard
    W-->>H: Redirect to GitHub
    H->>G: Authorize sign-in
    G-->>H: Redirect to callback with a code
    H->>W: Present code and state
    W->>G: Exchange code and fetch account ID
    W-->>H: Set a one-hour session cookie
    H->>W: Upload, rename, replace or delete
    W->>P: Read current meeting permissions
    P-->>W: Return assigned IDs and folders
    alt Account has access
        W->>R: Apply change in the meeting folder
        W-->>H: Confirm change
        Note over W,R: Next listing shows<br/>the change
    else Account lacks access
        W-->>H: Deny the change
    end
```

Ordinary page edits follow the same review and deployment steps without the host lookup. Removing an assignment takes effect when the new index reaches the Worker, even during an existing session. File changes need no site build. Changes to the Worker code require a separate release as described in [[Deployment]].

## Prepare the repository

1. Confirm that the GitHub organization owns `VQEG/vqeg.github.io` and that the default branch is `master`. In [Pages settings](https://github.com/VQEG/vqeg.github.io/settings/pages), set **Source** to **GitHub Actions**.
2. Review [the file administrators](../src/data/file-roles.json) and [code owners](../.github/CODEOWNERS). Keep [website-chairs](https://github.com/orgs/VQEG/teams/website-chairs) visible to organization members with explicit Write access to the repository. Limit membership to trusted general chairs and site administrators.
3. Protect `master` with two rulesets. [default](https://github.com/VQEG/vqeg.github.io/settings/rules/30110610) blocks deletion and force pushes and requires **Check** and **Build**. [Website reviews](https://github.com/VQEG/vqeg.github.io/settings/rules/30200049) requires a pull request, one approval and code owner review. Give `website-chairs` bypass access **For pull requests only** on the review ruleset alone. Keep the separate `@slhck` administrator bypass on both. See [GitHub code owners](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners).
4. Publish the site as described in [[Deployment]]. Verify that the [published meeting index](https://vqeg.github.io/meetings/archive.json) returns JSON directly. The Worker rejects redirects.

## Select the Cloudflare account

From the repository root, confirm that the checkout's direnv profile selects the VQEG account. For a new checkout, select the VQEG Wrangler profile and set `CLOUDFLARE_ACCOUNT_ID` locally. Keep credentials and machine-specific settings out of Git. Check the account ID against the R2 overview.

```sh
npx wrangler whoami
npx wrangler r2 bucket info vqeg-meeting-files
```

The VQEG account uses the `vqeg.workers.dev` subdomain. Verify it under **Workers & Pages** in the [Cloudflare dashboard](https://dash.cloudflare.com/). Keep `workers_dev` enabled for testing and preview URLs disabled in [wrangler.jsonc](../archive-worker/wrangler.jsonc).

## Connect Sveltia

1. The trial uses the [upstream Cloudflare template](https://github.com/sveltia/sveltia-cms-additions/tree/d08587b05fa2c06441ca33c96960228cea134d52/templates/cloudflare) with `@sveltia/cms-additions` 1.4.0, deployed manually via Wrangler. To reproduce it, follow the [Sveltia Additions setup wizard](https://sveltiacms.app/docs/additions/setup) to deploy Additions in the VQEG account. It needs no R2 permissions. Keep its admin secret in the team password manager.
2. Check that `backend.base_url` in [config.yml](../public/admin/config.yml) matches the Additions HTTPS origin. Publish any change.
3. Open [Sveltia CMS](https://vqeg.github.io/admin/), choose **Use Admin Secret** and create the first administrator. Register the GitHub App through the wizard and install it only on the website repository. Allow the website hostname.
4. Enable GitHub sign-in under **Administration → Sign-In**. Add editors as described in [[Access]]. Verify that an editor can submit a draft for independent review and cannot bypass branch protection.

## Connect Meeting File Management

1. In the VQEG organization's GitHub developer settings, [register an OAuth app](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app) dedicated to this dashboard. For testing, set the homepage to `https://vqeg-meeting-archive.vqeg.workers.dev/manage/` and the callback to `https://vqeg-meeting-archive.vqeg.workers.dev/manage/callback`. The app requests only public identity. Keep it separate from the Sveltia GitHub App.
2. Check `MEETINGS_URL` in [wrangler.jsonc](../archive-worker/wrangler.jsonc). Use the absolute URL of the published meeting index. Check that `ARCHIVE_URL` points to the same public bucket origin used by Astro. Keep the R2 binding named `ARCHIVE`.
3. Store the OAuth client ID, client secret and an independent, randomly generated session secret as [Worker secrets](https://developers.cloudflare.com/workers/configuration/secrets/). Use at least 32 random bytes for the session secret. Generate it in a password manager and paste it at the prompt. Never put these values in Git, Pages variables or a public CMS file.

```sh
npx wrangler secret put GITHUB_CLIENT_ID -c archive-worker/wrangler.jsonc
npx wrangler secret put GITHUB_CLIENT_SECRET -c archive-worker/wrangler.jsonc
npx wrangler secret put SESSION_SECRET -c archive-worker/wrangler.jsonc
```

4. Follow the Worker release steps in [[Deployment]]. Test sign-in with both a global administrator and a host assigned to one meeting. A signed-in, unassigned account should see no meetings. Check that a host cannot change files for a second meeting.
5. Set the repository variable `PUBLIC_ARCHIVE_API` to the Worker HTTPS origin without `/manage/`. Rebuild Pages. Verify the two-way links from Sveltia, a public listing and a disposable upload approved for public release.

## How sign-in works

The Worker uses [GitHub's authorization code flow](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps) with state and PKCE. It checks the signed login cookie, exchanges the code on the server and asks GitHub for the authenticated user's ID. It discards the GitHub token. The signed, secure, HTTP-only session cookie lasts one hour. The Worker checks the published ID lists before serving a management request. Rotate `SESSION_SECRET` to invalidate all sessions.

[Archive]: Archive.md
[Access]: Access.md
[Deployment]: Deployment.md
[Development]: Development.md
