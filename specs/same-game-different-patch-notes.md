# Same game, different patch notes

Owen asks the learner to give the Orbit Gardens team a repeatable way to draft release notes for Starling Games. The case assesses Domain 3, Task Statement 3.2. Explicit output rules and a worked example reinforce Domain 4 techniques. Use the [pilot challenge rules](pilot-challenges.md) and the [existing scenario contract](domain3-prototype-slice.md#d04-prototype-content-contract).

## Acceptance criteria

1. Owen’s briefing and two drafts for one past release establish prompt drift. The team needs a project-scoped definition, deliberate invocation and one file. The learner chooses the project command. The debrief explains when a project skill could also fit.
2. The learner compares frontmatter patches and sees the effect of each. The accepted patch advertises the branch and optional base, sets `disable-model-invocation: true`, and pre-approves the Git calls used by the body. Explain how other calls follow normal permission settings.
3. The learner chooses body excerpts. `main` is already checked out and is the default base. `$ARGUMENTS` supplies the required feature branch and optional alternate base. Ask for a missing branch. Verify the supplied feature branch and any alternate base before inspecting history. The output rules name the allowed headings, omit empty sections and internal changes, and specify the exact fallback. A worked example uses different commits from the rehearsal. A minimum client version is player guidance, while release dates and version labels are publisher metadata.
4. The learner reads simulated results for the co-op greenhouse branch, an internal-only branch, a missing argument and an unknown branch. They decide whether the results satisfy the requirements. The successful draft distinguishes a balance change from a compatibility notice. A second run demonstrates consistency with different wording.
5. Every incorrect decision shows a consequence, a question-shaped optional hint and a retry at the same step. Resolution stores the attempt’s explanations in Archive. Replay opens a fresh briefing. All actions are selections, and all command output is authored simulation.

## Delivery

Intermediate, about six minutes, untimed. Use the existing briefing, evidence, decision and resolution views. Keep the scenario available for local playtesting while the third free Inbox slot awaits a decision. [Claude Code skills documentation](https://code.claude.com/docs/en/skills)
