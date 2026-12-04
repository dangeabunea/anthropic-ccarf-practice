# Saved practice results

This extends the [practice workflow](multi-domain-practice.md) and [release requirements](../game/Requirements.md). See the [implementation plan](../plans/practice-results.md).

1. Save on confirmation of the last answer, including the last required selection on a multiple-answer question. Leaving early, opening results and starting a retake must leave the previous saved result unchanged.
2. Keep one JSON document under `ccarf.practiceResults` in browser local storage. Version 1 groups guides by exam guide version, then domains 1 through 5. An uncompleted domain is null. A completed domain records its UTC completion time, correct and total counts, and each question's objective, selected option IDs and exact-match correctness. Replace only the completed domain of the active guide.
3. Validate writes against the questions actually attempted. Validate stored structure and internal consistency on retrieval. Preserve scores as earned when published questions change. Provide typed retrieval for all results, available guides and individual domains, defaulting to the active guide. Support clearing one domain or all results.
4. Storage failures must leave gameplay usable. Preserve unreadable and unsupported data until explicit reset. Keep unfinished attempts, Inbox and Archive visit-only. No accounts, reporting UI or network collection.
5. In local preview, show a footer button to reset saved practice results. Confirm the scope before clearing all guides on this browser origin. Leave the current quiz, challenges and unrelated storage intact. Report success or failure. Hide the control when disabled and in static releases.

The [version 1 JSON Schema](../site/content/schemas/practice-results-v1.schema.json) defines the stored shape. For example, `guides["1.1"].domains["3"]` holds the latest Domain 3 result for guide 1.1. The root `version` identifies the storage format independently of the exam guide.

No open product questions. Historical review would require matching question content. This feature stores IDs and outcomes only.
