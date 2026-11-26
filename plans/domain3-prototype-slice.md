# Domain 3 prototype slice plan

Implements the [prototype feature](../specs/domain3-prototype-slice.md).
D01 through D15 are complete. See [demo verification](#demo-verification) for the D15 checks.

## Implementation and gaps at initial planning

| Area | Reusable | Gap against the proposed slice |
| --- | --- | --- |
| Content | 30 questions, three scenario JSON files, stable IDs, campaign list | Publish a selected subset without deleting source content; agree expanded scenario contract. |
| Practice | Single/multiple selection, exact-match scoring, per-option feedback, result breakdown | Fixed manifest selection; discard interrupted runs; remove timed entry from the prototype path. |
| Challenge | Evidence/action transitions, consequence text, success step | Explicit recovery controls, on-demand hint, attempt-specific mistake debrief, sender and portrait. |
| Progress | Completed IDs and replay action | Replace browser persistence with page-visit state; implement Inbox/New/Archive and fresh attempt lifecycle. |
| Navigation | Hash routing and activity screens | Exam overview with unavailable domains/Simulator and independent Domain 3 activities. |
| Presentation | Rose Studio styles and approved portrait assets | Inbox presentation, portrait build copying, accessible new controls. |
| Quality | Three Node tests; build validates references and strips TypeScript | No configured lint, type-check, or coverage scripts; current tests encode the superseded practice/timed bank split. |

The existing tests and scenarios demonstrate working prototype mechanics;
they do not approve the behavior. `app.ts` currently mixes rendering, state,
routing, and gameplay. Keep new attempt, scoring, and inbox rules in small
domain modules separate from DOM rendering and content loading.

## Ordered POC tasks

### D01 execution plan

1. Assemble the five proposed choices in the [scope decision](../specs/domain3-prototype-slice.md#d01-demo-scope-decision).
2. Record the owner's disposition there. Apply any revisions to the affected story criteria and task prerequisites.
3. Check the spec and delivery checklist for consistency, verify the document links, then mark D01 complete. D02 and D03 can begin after the sample and incident are settled.

### D04 and D05 execution

1. Encode the approved D03 script and the D01 publication list as the concrete examples in the [content contract](../specs/domain3-prototype-slice.md#d04-prototype-content-contract).
2. Exercise manifest ordering, content references, evidence and recovery transitions, and reachability with failing tests. Validate the selected catalog before writing build output.
3. Package participating portraits with the selected catalog and adapt the prototype reader to the published data. Check tests, build, output IDs, assets and desktop loading.

### Task sequence

Use the IDs below in order for the local demo. Each row has a single reviewable outcome. The prerequisite column identifies the inputs it actually needs. The [feature spec](../specs/domain3-prototype-slice.md) supplies the full story criteria. The [POC delivery checklist](poc-delivery.md) continues from the demo to the online pilot.

| ID | Task | Needs | Done when |
| --- | --- | --- | --- |
| D01 | Decide the demo boundary | — | Complete. The owner approved all five choices in the [scope decision](../specs/domain3-prototype-slice.md#d01-demo-scope-decision). |
| D02 | Check sample question content | D01 | Complete. The [question review](../specs/domain3-prototype-slice.md#d02-question-review) records the verified keys, source documentation and corrections to the bank. |
| D03 | Review the incident script | D01 | Complete. The [approved incident script](../specs/domain3-prototype-slice.md#d03-incident-script-review) covers the briefing, evidence, fixes, consequences, hint, debrief and official reference. |
| D04 | Settle the JSON contract | D02, D03 | Complete. The [version 1 contract](../specs/domain3-prototype-slice.md#d04-prototype-content-contract) links the manifest and complete incident and defines reference, transition and recovery rules. |
| D05 | Select and validate demo content | D04 | Complete. The static catalog publishes the ordered sample, one incident and its two portraits. [Publication tests](../site/test/publication.test.mjs) exercise ID resolution, transitions and reachability. Desktop checks opened the three-item sample and followed the incident from evidence to resolution. |
| D06 | Build the exam navigation | D05 | From the unofficial landing page, CCAR-F shows five domains and Exam Simulator. Only Domain 3 opens. Its two entries and demo counts match P1. |
| D07 | Present and submit a sample item | D05, D06 | Practice opens the ordered sample, shows progress and objective, and automatically submits when the required selection count is reached. Verify inline green and red feedback for a miss and neutral feedback while a multi-select answer is incomplete. |
| D08 | Score and explain one submission | D07 | Exact matches earn one point. A second submit cannot change it. Verify that a match shows the question explanation and a miss shows only the selected mistakes’ reasons followed by the correct choices. Both include the official link. The practice rendering test checks inline code in the release-notes prompt, choices, and both feedback outcomes. |
| D09 | Review and restart practice | D08 | A mixed 10-answer run yields the expected total and objective scores. Open a miss, follow its explanation, retake, then leave mid-run and return to a clean attempt. |
| D10 | Open the incident from the Inbox | D05, D06 | Challenges shows one New message. Opening it clears New for this visit and presents the approved sender, portrait and briefing. |
| D11 | Investigate the evidence | D10 | Inspect the CI log, then the decisive clue. The incidental clue records no mistake. Leaving mid-investigation and reopening starts at the briefing. |
| D12 | Recover from a wrong fix | D11 | Each wrong choice shows its own consequence. Try again returns to the decision. Show a hint reveals the question only on request. |
| D13 | Resolve and debrief | D12 | Clean and mistaken attempts show the successful fix and official reference. Only mistakes made in the current attempt appear with their consequences. |
| D14 | Archive and replay | D13 | First resolution empties the Inbox. Return to inbox, review the archived debrief, abandon a replay, then finish a fresh replay. One Archive entry retains the latest completed debrief throughout. |
| D15 | Verify the local demo | D09, D14 | Serve the static build and exercise both activities independently. Internal navigation retains read and Archive state. Reload starts with the New message and no previous answers. Record desktop, keyboard, test and build results against P1–P5 below. |

For behavior changes, first demonstrate the gap with a failing test, then implement and inspect the affected desktop flow. Reuse already-correct behavior after verifying it.

## Verification mapping

| Story | Automated verification | Desktop browser verification |
| --- | --- | --- |
| P1 | Manifest IDs/counts and route availability | Landing → CCAR-F → Domain 3; unavailable entries do not navigate. |
| P2 | Selection validation, locked submission, exact multi-select score | Answer a single-select and multi-select; read explanations and open documentation links. |
| P3 | Current-attempt totals and breakdown; fresh/discarded attempts | Finish 10/13, review a miss, restart, leave unfinished practice and return. |
| P4 | Step/reference validation, recovery/hint state, mistake-specific debrief | Inspect both clues; choose both wrong fixes; retry; finish; also finish without mistakes. |
| P5 | Inbox/New/Archive transitions; replay independence | Return from debrief, reread, replay, leave and reopen, reload. |

For application/content changes run `npm --prefix site test` and
`npm --prefix site run build`. Inspect keyboard focus, readable answer and
evidence text, status labels, and the Rose Studio presentation in the affected
desktop flows. Add meaningful lint/type/coverage tooling as appropriate and
report unavailable checks. Do not claim full Domain 3 acceptance from this slice.

## Demo verification

The static build publishes the 10 sample questions and one incident. The [navigation tests](../site/test/navigation.test.mjs) exercise the entry points and reload routing. The [practice tests](../site/test/practice.test.mjs) cover scoring, explanation review and retakes. The [challenge rules](../site/test/challenge.test.mjs) and [challenge view tests](../site/test/challenge-view.test.mjs) cover investigation, recovery and archive replacement.

On 24 November 2026, all 38 Node tests passed and the static build succeeded. The TypeScript source passed strict checking with a locally available compiler. The project has no configured lint script.

Desktop Chrome verification covered keyboard practice, scores of 2/3 and 3/3, multi-select locking, missed-answer review, and the official reference. Challenge verification covered both clues, both mistaken fixes, the requested hint, Archive reread, abandoned replay and replacement with a clean debrief. Reloading Archive restored one New message. Edge verified direct incident entry, reload from the incident to the opening Inbox, and six routes at 320 px without horizontal overflow or reported JavaScript or HTTP errors.

## Initial analysis verification

Read README, requirements/interview, learning and visual guides, content proposal,
naming spec/plan, source modules, build script, tests, campaign, starter scenario,
character notes, and question metadata plus selected question bodies.
This analysis does not include a browser or technical content accuracy audit.
Application tests/build are unnecessary for these documentation-only additions;
verify local document links and referenced content IDs before delivery.
