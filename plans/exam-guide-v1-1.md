# CCAR-F v1.1 implementation plan

Implement the [v1.1 content refresh](../specs/exam-guide-v1-1.md).

1. Add an exam overview regression check and show the guide edition and official link.
2. Create November question banks from the July sources, revise the audited items, and publish the expanded fixed sets. Verify all task IDs, existing question IDs, and any newly selected Domain 3 items.
3. Keep the existing challenge graphs. Revise the authored scenes in place. Add a regression check for a requested hint on retry and reuse the stored hint state to render it with the decision evidence.
4. Run publisher, lint, and application tests, then build the static site. Exercise the exam overview, practice results and feedback, and all six challenge routes in a desktop browser.
