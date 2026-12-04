# Claude Code Review: The Missing PR Comment

Elena hosts the second playable Domain 3 incident, after Leo’s case. The setting comes from [Scenario 5, Claude Code for Continuous Integration](../v1.1-nov2026/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf#page=4). The assessed skill is producing structured findings for inline PR comments under [Domain 3, task 3.6](../v1.1-nov2026/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf#page=15). The case follows the [pilot challenge rules](pilot-challenges.md). All PR activity is simulated.

1. Open Elena’s challenge from the shared inbox or its direct link. Home opens all cases and the Domain 3 shortcut preselects that domain. Read Elena and Leo’s exchange, inspect the changed shipping method in PR #218, then open the timestamped build output directly, identify the step number that printed the finding, then inspect pr-review.yaml before discussing the finding.
2. Try JSON output. Inspect the text in the result envelope. Choose the command that also passes the schema. A mistaken choice offers a consequence, hint and retry.
3. Complete the item schema for the existing commenter. Inspect the draft that already requires severity and message. Select the two location fields from six choices. Require a path, positive line number, allowed severity and message. A clean review permits an empty findings array.
4. Success opens Files changed with the bot’s comment on the added shipping line and Leo’s reply. Archive preserves the thread and attempt-specific debrief. Replay starts at Elena’s briefing.

The [scenario](../site/content/scenarios/buried-in-the-build-log.json) uses the [v3 authoring contract](challenge-authoring-schema.md) for briefing dialogue with cast IDs, labeled excerpts, and the resolution’s PR thread with a finding, source line, bot name and cast reply. The JSON and schema questions show their run context before the question and open directly after the preceding correct answer. The final correct decision opens the resolution directly.

After inspecting the workflow, the learner opens a conversation with Leo and Elena. Each character appears with their portrait and name before the learner chooses the review output.
