# Nine days for an in-stock item

Implement the [case spec](../specs/nine-days-for-in-stock.md) with existing evidence, decision and resolution scenes. Mara reports the incident, Leo investigates and Ravi runs the evaluations. Present the accepted code before the learner ships it to QA. Verify that the first rerun results appear after that action.

1. Extend the manifest-order publication test to require the Domain 2 case and objective.
2. Render the structured ticket in the shared evidence view. Check a second ticket and reject an incomplete activity entry. Trace both accepted choices and three retry paths against the supplied evaluation and task 2.1.
3. Keep the choice preview and QA registration excerpts in sync. Verify that both descriptions say when to call each tool and when to avoid it. Use ordered decision sections for excerpts and cast dialogue. Reuse excerpt file resolution and the existing dialogue renderer. Verify that Ravi’s portrait and update appear between the revised registrations and the prompt, with the tool name highlighted. Verify that publication rejects a dialogue speaker outside the cast and that another case renders the same sections with its own data.
4. Run the site tests and build. Open the case in the browser, inspect its evidence, retry a mistake, resolve the incident and check Ravi’s final report in Archive.
