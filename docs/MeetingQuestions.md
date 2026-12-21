# Answer meeting questions

[All guides](README.md) · [[MailingLists]] · [[Meetings]] · [[Files]]

Anyone can email [meetings@lists.vqeg.org](mailto:meetings@lists.vqeg.org) with a question about a VQEG meeting. The hosts share one inbox through a private mailing list. Asking a question doesn't subscribe anyone. The sender receives a direct answer and no other list traffic.

## Answer a question as a host

1. Mailman holds questions from non-members. The sender gets an acknowledgment. Moderators and owners get a notice that a message is waiting.
2. Open [Meetings in Postorius](https://lists.vqeg.org/postorius/lists/meetings.lists.vqeg.org/), sign in and choose **Held messages**. **Accept** a genuine question or **Discard** spam. Approve only the message. Leave future posts from that address subject to moderation.
3. Wait for the question to arrive in your inbox. Open the distributed question, **not the moderation notice**. Check whether another host has already answered.
4. Choose **Reply All**. Check that the person who asked is a direct recipient and that `meetings@lists.vqeg.org` is copied. Remove any unintended recipients. Send from your subscribed address.
5. The person gets your answer directly. Mailman normally distributes your copy to all the hosts, so they can see who answered. If the person replies to everyone, you may receive their follow-up directly while the list copy waits for approval again.

**Plain Reply** usually reaches only the person who asked. A reply sent only to the list reaches only the hosts. If you missed the sender, forward your answer to them. If you missed the list, let the other hosts know you've answered.

## Hand over to the next hosts

A list owner manages the roster in [Postorius](https://lists.vqeg.org/postorius/lists/meetings.lists.vqeg.org/). Each host needs two roles using the same email address.

1. Under **Users → Moderators**, add the host so they can approve questions.
2. Under **Mass operations → Mass subscribe**, add the host as a member so they receive questions and can post replies. Check **Users → Members** for an existing subscription first.
3. Have the host sign in with that verified address, open **Held messages** and confirm delivery is enabled. If Postorius refuses an administrative subscription, check your owner permissions and contact the list administrator. Keep public subscriptions closed.
4. Agree on who will answer any outstanding questions. Remove departing hosts under **Users → Moderators** and **Mass operations → Mass removal**. Check both rosters afterward.

The same list serves successive meetings. New members can read past questions in the private archive. Review membership before the handover and avoid circulating sensitive details. Publishing a host in [[Meetings]] grants no mailing list access. Review file permissions separately.

## Check the list settings

These settings apply specifically to the [meeting questions list](https://lists.vqeg.org/postorius/lists/meetings.lists.vqeg.org/). Use them when checking or restoring its configuration.

| Settings tab        | Setting                                   | Value                            | Effect                                           |
| ------------------- | ----------------------------------------- | -------------------------------- | ------------------------------------------------ |
| List Identity       | Advertise this list                       | No                               | Omit it from the public directory.               |
| List Identity       | Subject prefix                            | `[Meetings]` followed by a space | Let hosts filter messages.                       |
| List Identity       | Member roster visibility                  | Moderators                       | Restrict access to the host roster.              |
| Member Policy       | Subscription policy                       | Closed                           | Owners manage membership.                        |
| Message Acceptance  | Default action for members                | Default processing               | Host replies go through the normal checks.       |
| Message Acceptance  | Default action for non-members            | Hold for moderation              | Review incoming questions before distribution.   |
| Message Acceptance  | Discard held posts after                  | 0                                | Keep held messages until someone acts on them.   |
| Alter Messages      | Reply goes to list                        | No munging                       | Avoid directing replies exclusively to the list. |
| Alter Messages      | First strip Reply-To                      | No                               | Preserve a sender's own reply address.           |
| DMARC Mitigations   | Mitigation action                         | Replace From: with list address  | Send list copies under the list's domain.        |
| DMARC Mitigations   | Mitigate unconditionally                  | Yes                              | Apply the rewrite to every post.                 |
| Archiving           | Archive policy                            | Private                          | Restrict access to past questions.               |
| Automatic Responses | Notify users of held messages             | Yes                              | Acknowledge receipt.                             |
| Automatic Responses | Notify admin immediately of held messages | Yes                              | Alert owners and moderators.                     |

### Why the sender looks different

A delivered question typically shows `Asker Name via Meetings <meetings@lists.vqeg.org>`. This helps receiving servers accept forwarded messages from domains with strict DMARC policies. With **No munging**, the original sender normally appears in **Reply-To**. An existing reply address can affect the recipients. Always check the addresses before sending. See [Mailman's DMARC guidance](https://docs.mailman3.org/projects/mailman/en/latest/src/mailman/handlers/docs/dmarc-mitigations.html).

## Troubleshoot delivery

- **A host receives moderation notices but no questions.** Check membership and delivery status. Being a moderator alone only gives them moderation duties.
- **A host's reply is held.** Check the sending address and the hold reason. The list limits messages to **40 KB** and **10 recipients**. Attachments or long quoted threads can exceed the size limit. **Require explicit destination** is enabled, so put the list in To or CC.
- **Someone wants to subscribe.** Give them the questions address. For general announcements, point them to the [main reflector](https://lists.vqeg.org/postorius/lists/ituvidq.lists.vqeg.org/).
- **Spam is accumulating.** Review the queue and discard spam. A positive expiry such as 14 days would also delete unanswered genuine questions, so agree on a review schedule before changing it.

[Files]: Files.md
[MailingLists]: MailingLists.md
[Meetings]: Meetings.md
