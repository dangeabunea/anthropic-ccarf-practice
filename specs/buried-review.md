# Buried in the build log

Elena hosts the second playable Domain 3 incident, after Leo’s case. The setting comes from [Scenario 5, Claude Code for Continuous Integration](../v1.0-july2026/exam-guide.pdf#page=4). The assessed skill is producing structured findings for inline PR comments under [Domain 3, task 3.6](../v1.0-july2026/exam-guide.pdf#page=15). The case follows the [pilot challenge rules](pilot-challenges.md). All PR activity is simulated.

1. Open Elena’s challenge from the shared inbox or its direct link. Home opens all cases and the Domain 3 shortcut preselects that domain. Read Leo and Mara’s exchange about PR #218 and compare two review logs for the same commit.
2. Try JSON output. Inspect the text in the result envelope. Choose the command that also passes the schema. A mistaken choice offers a consequence, hint and retry.
3. Complete the item schema for the existing commenter. Require a path, positive line number, allowed severity and message. A clean review permits an empty findings array.
4. Success opens Files changed with the bot’s comment on the added shipping line and Leo’s reply. Archive preserves the thread and attempt-specific debrief. Replay starts at Elena’s briefing.

The [prototype contract](domain3-prototype-slice.md#d04-prototype-content-contract) gains an optional briefing dialogue with cast IDs, labeled text excerpts for evidence and decision steps, and an optional PR thread on a resolution with a finding, source line, bot name and cast reply. A correct decision can advance to another decision after its consequence is read. The final correct decision still opens the resolution directly.
