# Full-bank practice

## Scope and dependencies

The [demo](domain3-prototype-slice.md) provides submission, feedback and results. The remaining changes are question selection and retake feedback timing. See the [release requirements](../game/Requirements.md) and [confirmed decisions](../game/requirements-interview.md).

## Decisions to settle

Confirm the JSON mapping for objective membership and official references before changing the sampler. The full bank is the source for every draw.

## Acceptance criteria

- **P01 · Validate the practice bank.** Every published question resolves to an objective, valid answer keys, option explanations and official references. Each objective has at least two distinct items. Review the remaining explanations against official sources.
- **P02 · Draw a full practice run.** Draw two distinct items per objective from the whole bank and shuffle the combined set. Today this yields 12. With controlled randomness, exercise previously reserved items and a different objective count. Retakes and interrupted runs draw independently.
- **P03 · Offer feedback timing on retake.** Immediate feedback is the default. On a retake the learner can choose immediate or end-of-run feedback. In delayed mode, lock each submission and reveal answers and explanations only after the run is submitted.
- **P04 · Verify full-run review.** Complete one mixed-score run in each feedback mode. Check total and all six objective scores, links from missed objectives to explanations and official docs, and clean scoring on retake.

Use the [matching plan](../plans/pilot-practice.md) for ordering and verification.
