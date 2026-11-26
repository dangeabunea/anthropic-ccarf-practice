# Challenge step navigation

Status: Withdrawn from live challenges. Learners advance through Begin investigation, choices, Continue, and Try again. Inbox, Archive, and Replay remain available.

## Original design

Add Previous step and Next step to live challenge screens. Follow the wraparound behavior in the [challenge terminal design](challenge-terminal.md) and retain completion and replay from the [shared inbox](unified-challenge-inbox.md).

1. Both controls appear in the briefing, evidence, decisions, feedback, and earned debrief. Next starts the investigation from the initial briefing and continues a finding on the active step.
2. Learners can browse the briefing and evidence or decisions in authored order before answering. Start at the scenario’s `start` step after the briefing. The controls wrap through the available pages.
3. Browsed evidence and decision choices are readable. Only the active step accepts answers. Resume investigation returns to the active screen with its feedback, hints, and mistakes intact. Browsing leaves completion to the normal decision flow.
4. A solved case includes its debrief in the navigation cycle. Opening it from Archive starts at the saved debrief and supports review in either direction. Replay and leaving a case retain the existing reset rules.

The [prototype content contract](domain3-prototype-slice.md#d04-prototype-content-contract) already provides the required authoring order and transitions. This feature needs no new scenario fields.
