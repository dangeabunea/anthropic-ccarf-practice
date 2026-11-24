# Investigating a challenge in the terminal

Approved design for the playable steps of **Works on my machine**, objective 3.1. Leo and Mara start from the same commit. The runner accepts unit tests in both layouts, but review flags Leo’s placement. The learner traces a recurring team convention to Mara’s personal instructions.

[Open the interactive study](../game/design-snapshots/challenge-terminal.html) · [Review the example evidence JSON](../game/design-snapshots/challenge-terminal.json) · [Implementation plan](../plans/challenge-terminal.md)

## Experience

Each scenario defines its own sequence. Evidence can lead to further investigation, a conversation or the final decision. Previous and Next cycle through the authored steps immediately, including before inspecting evidence or answering. A correct answer adds the debrief to the cycle.

| Step in this case | What the learner does |
| --- | --- |
| Inspect Leo’s change | Read `tests/total.test.ts` and follow its import to `src/total.ts`. The CI log is an optional lead. |
| Trace the instructions | Read the project file and both developers’ personal files. The project file can be opened from the repository or either session. |
| Check the review criteria | Read Mara’s inline pull request comment on `tests/total.test.ts`, with her portrait and the import diff. She explains why the team keeps tests beside modules and which convention belongs to the team. Continue when ready. |
| Choose a fix | Select a change, see its consequence and retry with an optional hint. An incorrect choice shows **Incorrect** and its authored outcome. A successful fix opens a green **Pass · Challenge resolved** debrief. |

The mock uses short simulated excerpts. Shell commands use a dollar prompt. Claude Code slash commands use a chevron. The initial `/context` view summarizes usage and `/context all` exposes loaded memory paths. Editor tabs are a separate concept. [Claude Code commands](https://code.claude.com/docs/en/commands) · [Instruction loading](https://code.claude.com/docs/en/memory)

## Conventions and intended fix

The tracked project file documents named TypeScript exports, the focused test command and the pre-PR test command. Mara’s personal file combines the team’s unit-test placement and naming convention with her own review-summary preference. Leo’s personal file asks for verification commands in handoffs. The durable fix commits just the team convention. Moving Leo’s test fixes his branch. A passing test verifies behavior and leaves layout to code review.

Task Statement 3.1 explicitly assesses diagnosing a teammate missing user-scoped instructions. This case exercises that part of the objective. Anthropic documents project commands and team conventions as suitable shared instructions and describes user instructions as personal across projects. The repo, team policy and transcripts are fictional. Vitest’s default discovery pattern accepts a `.test.ts` file under either directory. [Exam guide, p. 12](../v1.0-july2026/exam-guide.pdf#page=12) · [Claude Code instruction scopes](https://code.claude.com/docs/en/memory#choose-where-to-put-claudemd-files) · [Vitest discovery](https://vitest.dev/config/include)

## Approved authoring contract

The example defines `start` and stable step IDs. An evidence step provides a prompt and an authored successor. Repository reads use paths. Personal reads include the session owner. A dialogue step names the speaker, text and next step. A decision supplies answer options, consequences, a hint and a success transition. A resolution supplies the debrief. Validate destinations against the authored case. The example uses a linear sequence with local retries. The order and number of investigations and conversations are authoring decisions.

## Acceptance criteria

| ID | Observable outcome |
| --- | --- |
| T1 | See the repository name and its file tree on entry. From the root, open logs, read ci.log and return to the parent. The command uses the displayed working directory. The log shows 84 passes. Reading the log alone keeps the learner on step one and the mistake count stays zero. |
| T2 | Inspect either teammate first. Both contexts list a project file and a personal file. Both project reads match the checkout. Personal reads show distinct contents. Switching back preserves investigation progress. The learner can leave either investigation immediately. |
| T3 | Next step from the session comparison opens Mara’s dialogue. Next step from the dialogue opens three final answers. A wrong fix, optional hint, retry, resolution and Archive replay follow the existing challenge rules. |
| T4 | Back returns from an open repository file to its containing directory and from a nested directory to its parent. Back is disabled at the repository root. Previous step and Next step are always available and wrap at both ends. Replay starts a fresh attempt. Keyboard users can reach every action, identify the active environment, and read the new output before acting again. Long paths and lines wrap on narrow screens. Command execution and feedback require neither typing nor animation. |
| T5 | Leaving an unfinished challenge or replaying starts a fresh investigation. Prose-only evidence still renders. Publication rejects unresolved or ambiguous workspace references with scenario and step identifiers. |

## Decision recorded 24 November 2026

The [scenario JSON](../site/content/scenarios/works-on-my-machine.json) owns the briefing, objective, cast and starting step. Its `terminal` object owns the repository, session excerpts and ordered terminal steps. The existing top-level steps provide the prose route for the current site engine. The standalone mock and its fixture are review snapshots. Use the scenario JSON as the authoring source for integration.

Previous/Next wraparound, optional exploration, directory Back, incorrect feedback and green pass are shared interaction rules. The case supplies its own review file, speaker, dialogue, answer outcomes and debrief. Campaign order, difficulty and objective mapping continue to apply. This design supersedes the earlier D03 incident script for this case.

Dependencies include the [published demo contract](domain3-prototype-slice.md), [release requirements](../game/Requirements.md), [challenge realism and recovery decisions](../game/requirements-interview.md), [authoring proposal](../game/study-modes-and-content.md), and [Rose Studio palette](../game/visual-design.md). The [pilot lineup](pilot-challenges.md) is a separate decision.
