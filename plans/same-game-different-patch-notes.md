# Authoring Same game, different patch notes

[Scenario and acceptance criteria](../specs/same-game-different-patch-notes.md)

The story and choice-based workflow were reviewed in chat and acknowledged on 26 November 2026. The final adjustment sets `main` as the checked-out default and only verifies supplied refs that need checking. Implementation follows the current workspace on `main` at `458961f`, with unrelated edits already present.

| Criteria | Implementation and verification |
| --- | --- |
| 1–2 | Author the briefing, past drafts, scope decision and three frontmatter patches in `site/content/scenarios/same-game-different-patch-notes.json`. Validate through `publishCatalog` with a local test manifest and inspect the choices in the browser. |
| 3 | Author separate decisions for the ref-handling and output instructions. Verify that the accepted snippets cover the default base, alternate base, missing branch and exact fallback. |
| 4–5 | Author a rehearsal decision with captured results and an Archive debrief. Use a scenario-specific test to try each wrong option, request its hint, retry, advance, and check the archived debrief and replay. Observe the test fail for the missing scenario before authoring it. |

Run `npm --prefix site test` and `npm --prefix site run build`. Use a local copy of the generated catalog with the draft added to play from the Domain 3 Inbox through Archive. Keep the regular publication manifest intact. The existing challenge views and external JSON schema support this path.

## Verification on 26 November 2026

- All 63 tests passed. The scenario test validates the draft with the normal publication validator and covers every wrong choice, the retained per-decision hint, retries, successful transitions, Archive and replay.
- The regular build succeeded with the existing two published Inbox cases. The third free slot is still open.
- The loopback preview timed out in the in-app browser. An offline copy using the built site and a separate draft catalog passed an end-to-end desktop-size check in headless Microsoft Edge. The browser check covered Inbox, patch choices, feedback, hint, retry, simulated results, sign-off, Archive and replay. The [local playtest copy](../.playwright-mcp/orbit-gardens/index.html) opens directly in a browser.
