# VQEG website handbook

Start with what you want to change. Check [testing availability](Setup.md#testing-addresses) before using the links below.

**Organizing a meeting?** Follow the [meeting playbook](MeetingPlaybook.md) for the checklist from registration and scheduling through slide publication, minutes and handover.

- **Change what a page says** in [Sveltia CMS](https://vqeg.github.io/admin/). This content management system lets editors fill in a form to change text, dates, links and host assignments. Saving a draft creates a proposed change on GitHub called a pull request. After review and merge, GitHub rebuilds the website.
- **Publish a document** in [Meeting File Management](https://vqeg-meeting-archive.vqeg.workers.dev/manage/). Hosts sign in with GitHub and upload directly to their meeting. They can do this without a website editor account. Uploads are public immediately.
- **Read the result** on the [VQEG website](https://vqeg.github.io/). Anyone can browse [Meetings](https://vqeg.github.io/meetings/) and download public documents without signing in.

For example, an editor adds the meeting date and assigns a host in Sveltia. Once the meeting is published, the host uploads the agenda in Meeting File Management and sends participants the public download link.

## Everyday work

| I want to…                                       | Guide        | Where                                           |
| ------------------------------------------------ | ------------ | ----------------------------------------------- |
| Change a page, a call date or a project's status | [[Editing]]  | Sveltia                                         |
| Create, complete or reactivate a project         | [[Projects]] | Sveltia                                         |
| Schedule a meeting or assign file managers       | [[Meetings]] | Sveltia                                         |
| Upload, rename, replace or remove a document     | [[Files]]    | Meeting File Management                         |
| Grant or revoke access                           | [[Access]]   | Meeting entry, repository or CMS administration |

## Mailing lists

- [[MailingLists]] explains how to choose a reflector, assign co-chair moderators and review held posts.
- [[MeetingQuestions]] covers answering questions and handing over the inbox to the next meeting hosts.

## Site operations

- [[Setup]] connects GitHub, Sveltia and Cloudflare.
- [[Development]] covers local previews, testing and the content model.
- [[Deployment]] covers GitHub Pages, Worker releases and the domain switch.
- [[Archive]] covers manual uploads, publications and the original migration.

A website edit goes through a pull request and a site build. Uploading an approved document makes it public immediately. If sign-in has not been configured yet, edit files in Git and use the manual archive workflow.

[Repository home](../README.md)

[Access]: Access.md
[Archive]: Archive.md
[Deployment]: Deployment.md
[Development]: Development.md
[Editing]: Editing.md
[Files]: Files.md
[Meetings]: Meetings.md
[Projects]: Projects.md
[Setup]: Setup.md
[MailingLists]: MailingLists.md
[MeetingQuestions]: MeetingQuestions.md
