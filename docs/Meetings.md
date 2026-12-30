# Schedule a meeting

[All guides](README.md) | [Meeting playbook](MeetingPlaybook.md) | [Testing addresses](Setup.md#testing-addresses) | [[Editing]] | [[Files]] | [[Access]]

Open [Meetings in Sveltia](https://vqeg.github.io/admin/#/collections/meetings) to create the public listing or change its details. Choose **New** or open a previous meeting and select **⋮ → Duplicate** beside Save. Chairs and admins can also use **New meeting** or **Edit meeting details** in [Meeting File Management](https://vqeg-meeting-archive.vqeg.workers.dev/manage/) if they also have editor access.

## Create or update an entry

1. Enter a title, format and dates. Use the same first and last day for a one-day event.
2. Choose a unique **Archive folder** such as `2027_05_ATT_USA`. Start with the year and two-digit month (`01`–`12`), then use letters A–Z or a–z with a single underscore between words. Keep the folder name unchanged after publication, even if the date moves. The folder determines which files the hosts can change.
3. Under **Venue and host**, add the location, organizer and contact email. The organizer is the person visitors see. File permissions are a separate field.
4. Under **Registration and links**, enter the attendance form, presentation submission form, schedule and minutes URLs. Leave pending links blank. Keep registration responses private.
5. Under **Instructions**, describe deadlines, travel and participation. Check copied dates, names, email addresses and form links.
6. Save a draft and follow the pull request steps in [[Editing]]. After the pull request merges and Pages publishes, open [Meetings](https://vqeg.github.io/meetings/) and check the new entry and its links.

The homepage, Meetings and Qualinet pages use the same event dates. The first build after the last day moves the event to Past meetings. Keep its file in `src/data/meetings/` to retain the page URL and assignments.

If the hosts will answer questions at [meetings@lists.vqeg.org](mailto:meetings@lists.vqeg.org), ask a list owner to update the roster before publishing the contact address. See [[MeetingQuestions]] for the handover.

## Give a host access

Under **Venue and host → GitHub usernames for file management**, add each person's GitHub login without the `@`. Tell them that the assignment is public. Do not enter a password, token or private email address.

Sveltia looks up each new username and records its numeric GitHub ID. Check both in the pull request. For example, an entry for the GitHub example account would contain

```yaml
archiveFolder: 2027_05_ATT_USA
fileManagers:
  - octocat
fileManagerIds:
  octocat: 583231
```

Send the host the link to [Meeting File Management](https://vqeg-meeting-archive.vqeg.workers.dev/manage/) once the meeting is published. A host can upload, replace, rename and delete files in this meeting's folder. They do not need CMS, repository or Cloudflare access. Check the list again when duplicating a meeting. Remove copied names unless those hosts should keep managing the new event.

To revoke access, remove the username and publish the change. Review the list again after the meeting. Assignments have no automatic end date. A person who is also a global chair or admin retains access through that role.

## Open the file list

Use **Manage meeting files** below the archive folder to open the corresponding meeting. The folder icon on the editor toolbar opens the full dashboard. A draft cannot receive uploads until the site publishes it. Older archive-only meetings have no CMS entry to edit. See [[Archive]] for those folders.

[Access]: Access.md
[Archive]: Archive.md
[Editing]: Editing.md
[Files]: Files.md
[MeetingQuestions]: MeetingQuestions.md
