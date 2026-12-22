# Manage access

[All guides](README.md) · [Testing addresses](Setup.md#testing-addresses) · [[Meetings]] · [[Setup]] · [[Deployment]]

Use [Sveltia CMS](https://vqeg.github.io/admin/) to edit website content and [Meeting File Management](https://vqeg-meeting-archive.vqeg.workers.dev/manage/) to publish documents. Meeting File Management requires GitHub sign-in. Sveltia supports both GitHub sign-in and local CMS accounts. Each service checks permissions separately.

| Responsibility     | How to grant it                                                              | What it permits                                |
| ------------------ | ---------------------------------------------------------------------------- | ---------------------------------------------- |
| Meeting host       | Add a GitHub username in the meeting's **Venue and host** tab                | Manage files for that meeting                  |
| Chair              | Add an account to `chairs` in [file-roles.json](../src/data/file-roles.json) | Manage files for every meeting                 |
| File administrator | Add an account to `admins` in the same file                                  | Same file permissions as a chair               |
| Website editor     | In Sveltia Additions, choose **Administration → Users → Add User → Editor**  | Edit website content across collections        |
| CMS administrator  | Assign **Admin** in Sveltia Additions                                        | Edit content and manage CMS users and settings |

An admin or chair sees links to the CMS. Following a link still requires CMS permissions. Do not give a host Editor access just to upload files. Sveltia's Viewer role allows reading and commenting. See [Sveltia users and roles](https://sveltiacms.app/docs/additions/users).

Manage email roles separately in [Postorius](https://lists.vqeg.org/postorius/lists/). See [[MailingLists]] for group co-chairs and [[MeetingQuestions]] for hosts. Include both roles in your access review when someone leaves.

## Add or remove a person

For a single event use [[Meetings]]. For a website editor, enable GitHub sign-in in Additions, enter their name and GitHub username and choose the appropriate role. To change it, open the user's menu and select **Edit User**.

For editors who sign in with GitHub, check their repository access too. Add them to [website-editors](https://github.com/orgs/VQEG/teams/website-editors) if they need Write access to create branches and pull requests. Organization owners already have access. Team membership and the Sveltia user list are managed separately.

- With **GitHub sign-in**, Sveltia uses the person's own GitHub permissions. Team membership alone does not grant CMS access.
- With a **local Sveltia Editor account**, the GitHub App can write on the editor's behalf without team membership.
- Anyone with **Write access** can also use GitHub directly. The same merge rules apply to changes made through GitHub and Sveltia.

For global file access, open a pull request changing the relevant object in `src/data/file-roles.json`. Use a lowercase login as the key and its verified numeric ID as the value. Confirm the account with the person and check the GitHub profile before merging.

```sh
gh api users/slhck --jq '{login, id, type, html_url}'
```

Removing a global assignment leaves any individual meeting grants in place. To offboard someone fully, review both global roles, all meeting assignments, CMS accounts and any direct GitHub or Cloudflare access separately.

## Review a permission change

Assignments are public in Git. Sveltia records numeric IDs alongside the usernames in the meeting frontmatter. For manual edits, keep both fields in sync. The build rejects missing, duplicate or unmatched IDs. Reviewers must check that the numbers belong to the intended accounts. The global role file uses the same login-to-ID mapping.

[GitHub recommends stable IDs](https://docs.github.com/en/apps/creating-github-apps/about-creating-github-apps/best-practices-for-creating-a-github-app) because logins can change. If a user renames their account, update the label and confirm the ID stays the same. Never automatically reassign a grant because a new account has claimed an old name.

After publication, check the [published meeting index](https://vqeg.github.io/meetings/archive.json). It contains global IDs and each meeting's `fileManagers` ID list. The Worker reads this index on each operation, including during an existing session. Allow for Pages deployment and cache propagation. A draft or failed build leaves the previous grants in effect. For an urgent suspension, disable the Worker route until you verify the published correction.

## Who can merge a pull request?

Regular editors, including project co-chairs, need one approval from someone with Write access and passing **Check** and **Build** checks. For paths listed in [CODEOWNERS](../.github/CODEOWNERS), each covered file needs approval from one of its listed owners. A code owner’s approval counts toward the one required approval.

- The [website-chairs team](https://github.com/orgs/VQEG/teams/website-chairs) reviews meeting entries, host assignments and global file roles.
- `@slhck` reviews the listed technical files, including workflows, CMS configuration and the archive Worker.

Members of `website-chairs` can merge **any** pull request in GitHub without approval once the checks pass. This applies even when someone else opened the pull request. By merging an editor’s work this way, the chair takes responsibility for reviewing it. The team cannot push directly to `master` or skip checks. The separate administrator bypass for `@slhck` still allows both.

When a chair changes, update the review team, the file roles and the Sveltia user list separately. See [[Setup]].

Treat all code that can change the published index, including MDX, as trusted code. Check the target folder on every permission change. Renaming a folder changes the files the meeting controls.

[Deployment]: Deployment.md
[Meetings]: Meetings.md
[Setup]: Setup.md
[MailingLists]: MailingLists.md
[MeetingQuestions]: MeetingQuestions.md
