# Launch menu and static delivery implementation plan

The online pilot combines [full-bank practice](pilot-practice.md) and the [free challenges](pilot-challenges.md). The local demo carries a sample label, and the launch feedback flow is still open. The [feature spec](../specs/pilot-launch.md) defines the observable result for each task.

| Order | Work item | Prerequisites |
| --- | --- | --- |
| P12 | Settle the feedback action | — |
| P13 | Finish the launch menu | P04, P11, P12 |
| P14 | Rehearse the release build | P13 |
| P15 | Publish and smoke-test | P14 |

For P13, verify all five home and overview domain links, domain-specific empty inboxes and the free activity links in navigation tests and a desktop browser.

Use the agreed feedback flow and the existing static build. Record the local rehearsal separately from the hosted smoke test so a missing asset or broken deployment path is visible.

Follow the [project verification workflow](../AGENTS.md) for each change.
