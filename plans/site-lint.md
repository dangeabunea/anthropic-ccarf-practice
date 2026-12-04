# Site lint plan

Implements [site lint checks](../specs/site-lint.md).

The site uses Node's built-in test runner and strips TypeScript types during
publication. The npm scripts currently start those commands directly.

1. Add Biome as a development dependency and configure a correctness baseline
   for TypeScript, JavaScript, and CSS. Resolve existing findings with small,
   behavior-preserving changes.
2. Run lint before tests and the build and document the standalone command.
3. Verify that a temporary violation blocks both npm commands. Remove the
   probe and run a clean install, lint, tests, and build.

## Verification

- Confirmed lint scanned browser code, Node scripts, tests, and both stylesheets.
- A temporary TypeScript `debugger` statement and malformed CSS blocked both
  commands before their main steps. Both probes were removed.
- The clean install, standalone lint, all 95 tests, and the static build passed.
