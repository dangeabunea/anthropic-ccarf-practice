# CCAR-F v1.1 content refresh

The [product requirements](../game/Requirements.md) target the [November 2026 CCAR-F exam guide](../v1.1-nov2026/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf). Its task statements and domain weights carry over from July. The exam overview identifies the edition and links to Anthropic’s guide.

## Practice questions

- Publish the reviewed November banks. Preserve the IDs of existing questions, assign unused IDs to additions, and keep the July source and snapshots as historical records.
- Keep the [fixed, domain-scoped practice runs](multi-domain-practice.md) and their feedback and scoring. Add scored questions for gaps found in the review, including deterministic prerequisites, error recovery, instruction scoping, CI, batch selection, and source reliability.
- Keep exam guidance and current Claude behavior clear when their assumptions differ. Put model, interface, and workflow requirements that determine a correct answer in the question itself.

## Challenges

- Preserve the six published routes, including their step, option, retry, and resolution IDs. Update titles, questions, hints, evidence, and debriefs to match the tested decision and the order in which the learner sees the evidence.
- A hint is initially hidden. After an incorrect answer, the learner can request it. On retry it appears with the same decision’s evidence, before the question. It stays scoped to that decision and resets on replay.
- The two legacy drafts remain outside the [publication manifest](../site/content/prototype.json).

## Verification

Check the version link, bank and reference validation, objective coverage, stable IDs, and published workflow graphs. Play revised routes through wrong answers, hints, retries, resolution, Archive, and replay.

See the [implementation plan](../plans/exam-guide-v1-1.md).
