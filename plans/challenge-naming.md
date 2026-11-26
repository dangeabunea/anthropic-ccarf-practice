# Descriptive challenge naming plan

Implements [the naming spec](../specs/challenge-naming.md).

The prototype renders the campaign heading directly from JSON. Only copy and documentation changes are required; no gameplay behavior changes or new tests are needed.

- Update the campaign title and authoring example to **Domain 3 challenges**.
- Update README copy, record the confirmed decision, and mark naming research historical.
- Preserve campaign and scenario IDs, scenario order, and navigation.
- Verify the heading in the desktop browser; run application tests and build for the content change. Check documentation links and copy consistency.

Verification completed: all three application tests pass; the static build passes; the generated catalog contains the new heading; local links in README, spec, and plan resolve. No lint, type, or coverage scripts are configured. Desktop browser verification was attempted but could not be completed: the available in-app browser could not reach the local server (connection timeout). The actual rendered page remains unverified.
