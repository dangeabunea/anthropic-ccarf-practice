# Unified Challenges inbox

## Scope and dependencies

The [release requirements](../game/Requirements.md) and [inbox interview](../game/requirements-interview.md#unified-challenges-inbox) define one mailbox for all published challenges. Keep the existing case briefings, investigations and debriefs.

## Acceptance criteria

1. Home opens All domains. Each domain shortcut and its legacy inbox URL open the common mailbox with that domain selected. The mailbox heading reads **Challenge Inbox** and uses a retro inbox tray icon.
2. Show all published cases in manifest order. A labeled selector offers All domains and all five named domains. Both folder counts and message lists reflect the selection.
3. Each clickable row shows a pixel portrait, sender, subject, briefing excerpt, domain and, until opened, a **New** badge with stepped corners. Use the [Rose Studio guide](../game/visual-design.md) for the responsive layout and visible keyboard focus.
4. Resolution moves the case to Archive. Return links preserve folder and domain through debrief and replay. A direct case link returns to the full inbox. Reload resets the visit.
5. Distinguish unpublished domains, an empty Archive, a cleared domain and a cleared inbox. Provide links to all domains or the relevant Archive from empty inboxes.
6. Author a required numeric `domainId` from 1 through 5 on each scenario. Validate published objective references against that domain. Keep content IDs and publication selection stable.
7. Open a selected message in a reading pane inside the mailbox, with the folder controls and domain filter still visible. A **Back to Inbox** or **Back to Archive** link returns to the same folder and domain. **Begin investigation** switches to the dedicated investigation layout. The Archive opens saved debriefs in the same reading pane, and replay opens the original briefing there.
8. Opened messages use the full width inside the mailbox padding. Briefings can mark filenames, paths, and other technical references with backticks. The opened message and its list excerpt render those references as inline code.

## Open questions

None for this change. Selection of the third free challenge belongs to the [pilot content feature](pilot-challenges.md).
