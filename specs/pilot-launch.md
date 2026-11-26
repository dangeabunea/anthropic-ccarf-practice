# Launch menu and static delivery

## Scope and dependencies

The online pilot combines [full-bank practice](pilot-practice.md) and the [free challenges](pilot-challenges.md). The local demo carries a sample label, and the launch feedback flow is still open. See the [release requirements](../game/Requirements.md) and [confirmed decisions](../game/requirements-interview.md).

## Decisions to settle

The owner must select the feedback destination, placement and delivery flow. Select the hosting destination and obtain publication authorization before deploying.

## Acceptance criteria

The current menu focuses on the free activities. The Hero’s Expansion Pack is deferred to a later release.

- **P12 · Settle the feedback action.** Record the approved button location, destination and expected result. If submissions are involved, agree fields and delivery before implementing collection.
- **P13 · Finish the launch menu.** Leave feedback reaches the agreed destination and produces the agreed result. Remove the demo counts and verify Domain 3 practice and scenario access against the agreed free selection, and verify the shared inbox filter from all five domains, including a domain with no published cases.
- **P14 · Rehearse the release build.** Serve site/dist over HTTP. From a clean visit complete both activities, follow a missed-item reference, recover from a wrong fix, replay, and reload. Verify JSON, artwork, keyboard navigation and Rose Studio presentation. Record test, build and configured quality-check results.
- **P15 · Publish and smoke-test.** Publish the verified static files to the authorized host. Record the URL and verify from a fresh desktop browser that both activities load their JSON and portraits at that URL, a submission works, and visiting requires no account.

Use the [matching plan](../plans/pilot-launch.md) for ordering and verification.
