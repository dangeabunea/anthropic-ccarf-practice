# Practice results implementation

Implement [saved practice results](../specs/practice-results.md) alongside the existing in-memory attempt. The current results screen opens after the last answer, too late to guarantee saving on exit.

- For criteria 1 and 2, test the final confirmation transition before wiring it to the service. Reuse existing exact-match scoring. Check partial selections, duplicate events, retakes and both Domain 3 routes.
- For criteria 2 through 4, test the typed service with injected storage and clock. Compile the schema validator for the static browser build. Exercise guide isolation, invalid records, unavailable storage, historical reads and scoped deletion.
- For criterion 5, enable the footer control only in the development server response. Check confirmation, cancellation, failure and the production default in a fresh browser context.
- Run lint, tests and build. Verify a full browser attempt persists before opening results, survives reload and remains intact through an interrupted retake.
