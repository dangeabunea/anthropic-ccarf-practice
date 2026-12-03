# Integrating Elena’s CI review

[Scenario and acceptance criteria](../specs/buried-review.md)

| Criterion | Implementation and verification |
| --- | --- |
| 1 | Publish a second scenario in the manifest and campaign. Use the published catalog for home page challenge links and sender portraits. Check both entries, the changed method, red and green aligned diff rows, ordered build output, the step-identification checkpoint and the separate workflow excerpt in the browser. |
| 2–3 | Extend decision transitions and render authored CLI excerpts and a six-checkbox schema decision. Test a wrong turn, hint, retry and direct transitions with inline run context before Archive completion. |
| 4 | Render the thread from the authored finding and reply in the resolution. Verify the line, payload, archived thread and fresh replay through the playable route. |
| v2 migration | Associate the case with the v2 schema and verify it through the publisher and player. Preserve scene and option IDs, authored evidence, dialogue, transitions and archived review. Assert that every published challenge uses v2. |

Run the site tests and build, then play the case on the local server.

Check that Discuss the finding opens the cast dialogue and that Choose the review output advances to the format decision.
