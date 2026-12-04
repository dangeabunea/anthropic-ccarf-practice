# Implement Incomplete defect triage

The [spec](../specs/incomplete-defect-triage.md) defines the playable route. Use the existing evidence and decision scenes for the simulated run and two patch choices.

| Criteria | Authored route and verification |
| --- | --- |
| T1 | Open Ravi’s briefing in the Domain 1 inbox. Check the goal, then check the request, tools, and starting ticket state in `reproduce`. |
| T2 | Run the original agent and check that both tickets still show Untriaged in `original-result`. Inspect the early exit and open each of the three JavaScript previews without submitting a choice. Try the completion-word choice, retry, and select the stop-reason fix. |
| T3 | Verify Ravi’s dialogue precedes the trace. Check that the visible excerpt in `fix-results` shows the existing tool handler and that both choices use collapsed JavaScript previews. Open each to compare two explicit calls with a loop, then try the hard-coded choice and retry. |
| T4 | Show the confirmation as scene context on `review-tool-fix`. Check that the patch and full code both use `toolResults` and that the open code panel shows more lines at once. |
| T5 | Check the saved severities precede Ravi’s confirmation, the debrief explains the ID match, and the loop diagram follows. Verify the same order in Archive. |

Run the publication and navigation tests, the full test suite and the static build. The case belongs to the general and Domain 1 inboxes through the manifest.

Use the shared `snippet` field for code previews. Add optional `snippet.collapsible` to opt into a native disclosure separate from the answer button. Verify that publication preserves the flag, rejects invalid values, and continues to highlight both display modes. Check both decisions and resolution in the browser.
