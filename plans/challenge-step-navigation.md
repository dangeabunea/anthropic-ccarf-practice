# Implement challenge step navigation

See the [feature spec](../specs/challenge-step-navigation.md).

## Rollback

Remove the live step controls, review state, and associated styles. Verify that briefing, evidence, feedback, resolution, Archive, and replay still use their existing actions without the added controls.

The rollback regression test failed before the controls were removed. All 64 tests and the static build passed afterward. A desktop-size Edge run against the built files verified the Inbox, investigation, hint and retry, debrief, Archive, and replay.

## Original implementation

The live view currently only offers Begin investigation, Continue, and answer or retry controls. Add a review position to `site/src/challenge-view.ts`, separate from the active attempt in `site/src/challenge.ts`. List the briefing, authored evidence and decisions, and the debrief when available. Reuse the existing navigation actions and focus behavior for the new controls. Keep the terminal mock, publication manifest, and JSON contracts as they are.

Add view tests for both directions, wraparound, skipping ahead to review, resuming feedback, Archive, and resetting review on replay. Observe the tests fail before adding navigation. Run `npm --prefix site test`, `npm --prefix site run build`, and an Edge desktop playthrough with the draft and a published scenario.

## Verification

Both navigation tests failed before the controls were added. All 65 tests and the static build passed after implementation. A desktop-size check in headless Edge verified wraparound, read-only preview, focus on the reviewed step, resuming a requested hint, completing and replaying the Orbit Gardens draft, and rereading Leo’s CI evidence after solving his case. The [offline playtest](../.playwright-mcp/orbit-gardens/index.html) contains the updated controls.
