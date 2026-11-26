# Unified Challenges inbox

Implement the [mailbox spec](../specs/unified-challenge-inbox.md) against the existing static catalog and in-memory visit.

| Criteria | Existing gap and change | Verification |
| --- | --- | --- |
| 1, 4 | Replace domain-specific inbox routing and fixed return links with folder and filter context in the hash. | Exercise entry points, legacy links, browser history, replay and reload. |
| 2, 5 | Filter the published scenario list before counting folders. Use the full catalog to distinguish global and domain completion. | Use two-domain fixtures and check empty and cleared folders. |
| 3 | Add the labeled filter and domain metadata to the message list. Use existing character art and a retro inbox tray in the mailbox heading. | Inspect desktop and narrow layouts, keyboard focus and unread state. |
| 6 | Remove Domain 3 assumptions from scenario validation and domain counts. | Test valid cross-domain publication, invalid domains and mismatched objectives. Run the suite and build. |
| 7 | Reuse the mailbox header and toolbar for opened messages. Render the dedicated case layout after investigation begins. | Check the briefing, Back link and domain filter, transition to investigation, archived debrief and replay. Verify the reading pane on desktop and narrow screens. |
| 8 | Reuse the inline-code renderer in list excerpts, mark the technical references in Leo’s briefing, and remove the reading pane’s width cap. | Check the code spans in the opened briefing and list excerpt in the view test. Inspect the opened briefing in the desktop preview. |

## Verification

All 60 tests passed and the static build published 50 questions and two Domain 3 challenges. Mixed-domain fixtures cover filtering, counts, domain and global completion, replay and invalid metadata. Chrome checks covered Home, the overview, domain shortcuts, legacy and direct URLs, Back, debrief, Archive replay, reload and keyboard selection. Inspected the desktop and mobile layouts and verified no horizontal overflow at 320 and 375 pixels.

For criterion 8, all 63 tests passed and the static build published 60 questions and two challenges. The desktop preview showed four inline code highlights in Leo’s briefing and text flowing across the available mailbox width.
