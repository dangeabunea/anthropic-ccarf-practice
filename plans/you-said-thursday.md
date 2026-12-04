# You said Thursday

Use the reviewed route and acceptance criteria in the [case spec](../specs/you-said-thursday.md). The player already supports the ticket, both decisions, retry and hints, the replay action, and the Archive debrief through existing v2 scenes.

1. Extend the publication assertions for the sixth local case and its Domain 5 objectives.
2. Author the case in `site/content/scenarios/you-said-thursday.json`, register it last in the local prototype manifest, and update the README’s inbox inventory.
3. Review both decisions against the November 2026 exam guide. Compare the incident, decision evidence, case record, replay, and debrief for consistent amounts, dates, status, and transfer order.
4. Run the tests and build. Open the Domain 5 case in the desktop browser, check the ticket and decision evidence, take a mistake and retry in each decision, run the replay, and reopen the saved debrief in Archive.

## Browser review changes

- Use Harbor Mobile Helpbox consistently. Verify Jamie’s explicit refund request and Casey’s repeated question. Compare the retained turns across the three excerpts, then confirm the omitted facts appear in a prose note.
- Open the rebuilt prompt on the correct answer. Compare the prompt and latest message with the example builder output. Run the context replay before showing the second decision.
- Open the rebuilt prompt scene with its authored heading and explanation. Check that the heading names the fix, the replay names the Helpbox team, and the learner can run the replay immediately.
- Use a separate evidence scene for the context replay result. Verify the heading, open log, and matching values appear only after **Run the context replay**, then check that **Continue** opens the routing decision.
- Show observed and expected behavior for each routing issue before asking for the revised policy. Verify that the routing replay follows the accepted instructions and that both parts appear in the final debrief.
- Verify that the routing decision displays its optional heading before the evidence and keeps the question beside the answers. Use “the customer” in the routing cases and show the accepted policy in the expanded `routing.md` preview.
