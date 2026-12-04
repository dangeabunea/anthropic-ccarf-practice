# Site lint checks

## Scope

Add automated syntax and correctness checks to the site tooling described in
the [project guidance](../AGENTS.md). Cover browser TypeScript, Node scripts and
tests, and site stylesheets. Use Node.js 22.13 or later and install the linter
through the existing `site` npm package.

## Acceptance criteria

- `npm --prefix site run lint` checks the maintained source and reports the
  file, line, and rule for each violation.
- `npm --prefix site test` and `npm --prefix site run build` run lint first and
  stop before tests or publication when it fails.
- A clean checkout passes lint, the existing tests, and the static build after
  `npm --prefix site ci`.

The baseline focuses on correctness and runs without rewriting files.
Generated output, formatting enforcement, and TypeScript type checking are
outside this scope.
