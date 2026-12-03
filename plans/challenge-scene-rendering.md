# Shared challenge scene and section renderers

The [feature spec](../specs/challenge-scene-rendering.md) defines the authoring and rendering contract. The user approved implementation on 2026-12-03. Analysis baseline was `main` at `0a997aa`, with 81 passing tests and a build of six challenges and 60 questions.

| Change | Verification |
| --- | --- |
| Add one ordered section dispatcher and extract the shared renderers. | Assert mixed and repeated section order, semantic QA labels, optional Actual, text escaping, and the existing interaction hooks. |
| Validate v3 sections and derive workflow controls from authored choices. | Test valid and invalid v3 fixtures, v2 compatibility, and the publication graph and resource checks. |
| Migrate all six published challenges. | Compare the six workflows with the v2 baseline. Drive each route through resolution, Archive, and replay. |
| Teach the v3 architecture and extension workflow. | Check the spec, authoring contract, terminal contract, and AGENTS.md links. |

Run `npm --prefix site test` and `npm --prefix site run build`. Walk all six cases in a desktop browser. Verify focus on findings, hints, and retries, plus QA rows and terminal at a narrow viewport.

## Observed verification

- 95 tests passed. The build published 60 questions and six v3 challenges.
- All six challenges reached resolution in the desktop browser and appeared in Archive. Findings, incorrect-answer feedback, hints, and retry moved focus to the expected content.
- At 390 px, Harbor Mobile showed four QA blocks with their labels, and terminal inspection opened the project file. Both screens fit the viewport.
