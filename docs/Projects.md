# Manage projects

[All guides](README.md) · [Testing addresses](Setup.md#testing-addresses) · [[Editing]] · [[Development]]

Open [Projects in Sveltia](https://vqeg.github.io/admin/#/collections/projects) to edit the [public project directory](https://vqeg.github.io/projects/). Choose **+ → Project** to create a project, or open **Projects** to filter existing entries by status.

- Choose **Active**, **Completed** or **Dormant**. The next website build updates the Projects overview. Changes to status leave the project URL intact.
- Select one or more categories for active projects. Without a category, an active project appears under **Other working groups**. The editor keeps categories when a project becomes dormant so they remain available if it resumes.
- Use the short link label for an acronym and the expanded name for its meaning. If you leave both blank, the overview links the page title. Add a history note for closing dates or successor groups. Review the note when reactivating a project.
- Use **Website pages → Projects overview** for section introductions and external links. Keep the `ProjectList` components in place. They list the individual projects automatically.

When group leadership changes, ask a list owner to update the moderators in Postorius. Each co-chair moderates their own group’s list. See [[MailingLists]].

Each project lives directly in `src/data/page/projects/`. The Hybrid project has an explicit `slug` to preserve its older nested address.

[Development]: Development.md
[Editing]: Editing.md
[MailingLists]: MailingLists.md
