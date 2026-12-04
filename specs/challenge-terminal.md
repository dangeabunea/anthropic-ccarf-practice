# Investigating instruction scope in the terminal

**Works on my machine** covers [objective 3.1](../v1.1-nov2026/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf#page=12). Leo and Mara work on separate branches of the same module. A reviewer asks Leo to move his new unit test beside its module. The learner investigates why two Claude Code sessions received different guidance and chooses how to share the team convention.

## Published experience

| Stage | Observable acceptance criteria |
| --- | --- |
| T1 · Briefing | Leo describes the different branches, the affected test and the review request. Begin investigation opens Leo’s simulated Claude Code session with a selectable `/context` command. |
| T2 · Investigation | The learner runs `/context`, expands its memory breakdown with `/context all` and opens paths from that output. Both sessions show the same tracked project file. The identical personal path opens the current developer’s own instructions. Switching between sessions lets the learner compare their contents. |
| T3 · Decision | The learner can proceed directly from the investigation to the fix. Each unsuccessful choice shows an explicit verdict and its specific consequence, followed by retry and an optional hint. The successful choice shares only the unit-test placement and naming convention. |
| T4 · Resolution | The debrief shows `cat CLAUDE.md` with the resulting project file on the left and an explanation of the shared and personal instructions on the right. Narrow displays stack the two panels in reading order. Archive preserves the result and mistakes. Replay opens a new attempt. |
| T5 · Reuse | Another scenario can reference the same terminal scene and supply its own repository, cast, files, decisions and commit. Commands and paths are selectable with a keyboard. Publishing rejects broken references. Scenarios using ordinary prose evidence retain their existing flow. |

Claude Code slash commands use a chevron. Shell reads use a dollar prompt. The displayed outputs are authored excerpts. [Claude Code commands](https://code.claude.com/docs/en/commands) · [Instruction loading](https://code.claude.com/docs/en/memory)

## Authoring contract

A scenario’s top-level `start` and `steps` define the published route. A terminal workflow step gives the next decision’s stable ID in `next`. Its terminal section owns the title, prompt, root and sessions. Each session lists its loaded files in display order with a scope label. Bind a shared file by ID or supply its path and contents inline. The first session opens initially.

The resolution owns a commit resource pointing to the shared starting file, the added convention and its explanation. The decision owns answer labels, consequences, retry, hints and mistake debriefs.

The [live section architecture](challenge-scene-rendering.md) defines shared composition. The [preview scene catalog](../site/content/scene-catalog.json) defines preview interaction IDs and required fields. Each [scenario](../site/content/scenarios/works-on-my-machine.json) supplies its own evidence. The [standalone design study](../game/design-snapshots/challenge-terminal.html) and [fixture](../game/design-snapshots/challenge-terminal.json) also illustrate repository browsing, a PR comment and a commit. Its step carousel belongs to the study. The [published navigation decision](challenge-step-navigation.md) governs the site.

## Dependencies

- [Implementation plan](../plans/challenge-terminal.md)
- [Prototype content contract](domain3-prototype-slice.md)
- [Shared inbox and archive](unified-challenge-inbox.md)
- [Release requirements](../game/Requirements.md) and [confirmed interview decisions](../game/requirements-interview.md)
- [Authoring proposal](../game/study-modes-and-content.md) and [Rose Studio visual guide](../game/visual-design.md)
