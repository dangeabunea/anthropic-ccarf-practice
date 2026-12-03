# Project guidance

Build an unofficial, gamified CCAR-F exam preparation site. The first release
covers Domain 3; refine it before expanding to other domains.

## Read only what the task needs

- Start with [README.md](README.md) for repository orientation and local setup.
- For product decisions, read [Requirements.md](game/Requirements.md) and the
  relevant sections of the [requirements interview](game/requirements-interview.md).
  Distinguish confirmed decisions from proposals and deferred ideas.
- For content contracts and authoring, consult the
  [study modes proposal](game/study-modes-and-content.md). Its examples are provisional.
- For learning design, consult [learning research](game/game-learning-research.md)
  and the requirements above.
- For visual design, use [Rose Studio](game/visual-design.md) as the reference
  for colors, typography, components, and artwork. Page layout is an open
  design decision.
- When feature specs and plans exist, read the relevant files in `specs/` and
  `plans/`, plus their dependencies. Do not load every feature by default.

## Technical essentials

- Use TypeScript, HTML, and CSS. Use Node.js 22.13 or later for local tooling.
- Deliver a static site with browser-side gameplay. Defer server-side storage,
  accounts, analytics, and collection forms until explicitly brought into scope.
- Keep questions, scenarios, and campaign definitions in external JSON. Preserve
  stable content IDs and validate references. New mechanics may require code.
- Keep domain rules separate from UI and storage concerns. Prefer small, clear
  modules and dependencies with licenses suitable for commercial use.
- Treat the current implementation as a prototype: it may differ from confirmed
  requirements. Existing code and tests do not establish intended behavior.

## Authoring challenges

For support-ticket evidence, follow the approved SUP-204 layout in
[Nine days for an in-stock item](site/content/scenarios/nine-days-for-in-stock.json).
Show the issue key and status, title, reporter and relevant priority. Put the
incident narrative in Description and subsequent investigation notes in
attributed Comments below it. Use the shared ticket renderer.

Use the [ccar-exam-challenge skill](.agents/skills/ccar-exam-challenge/SKILL.md) to turn a scenario idea into a playable case.

- Mark code excerpts with `"format": "code"`. The publisher detects the language
  and highlights code, including answer snippets, automatically. Use a language
  override only when the preview needs it. Keep logs and prose readable as text.
- Author each challenge in external scenario JSON. Give it stable metadata
  and a workflow with an entry step, scene instances and explicit transitions.
  Keep case-specific dialogue, terminal sessions, file paths and contents,
  choices, feedback and resolution in JSON. Reference shared cast and resources
  by stable ID or scoped path. For a new case, start from the smallest published
  example that uses the needed interactions and register it in the publication
  manifest when ready.
- Reuse scene types from the [scene catalog](site/content/scene-catalog.json).
  Check the [live terminal contract](specs/challenge-terminal.md) before using
  a scene from a design preview. The workflow engine owns progression, retries
  and attempt state. A shared renderer takes the scene, its resolved resources
  and current state, presents the interaction and reports learner actions back
  to the engine. Dispatch by supported scene type. Keep scenario IDs, character
  names, literal evidence and case-specific step order out of renderer logic.
- A scenario using supported interactions should ship through content changes
  alone. When a new interaction needs code, define its JSON contract, implement
  the shared behavior once, and test the same renderer with different authored
  data. Verify the published route through to resolution.
- Use the [v2 scenario schema](site/content/schemas/challenge-v2.schema.json)
  and [authoring contract](specs/challenge-authoring-schema.md) when authoring
  or extending a live challenge. Associate new scenario files with the schema
  for editor completion. The publisher validates v2 cases against this schema.
  Keep scene field definitions in one place so the editor and build agree. Extend the existing
  [publication checks](site/scripts/publish.mjs) for relationships across the
  data, including unique IDs, valid resource and transition targets, reachable
  steps and a path to resolution. For contract changes, cover a valid example
  and a rejected example and verify existing published cases still build.

## Feature workflow

1. Keep one spec per feature in `specs/`. Record scope, observable acceptance
   criteria, dependencies, and open questions. Link to shared requirements.
2. Before implementation, settle behavior-changing questions and define the
   feature's required content and JSON contracts. Do not invent product decisions
   or treat proposed stories and mechanics as approved.
3. Create a matching plan in `plans/`. Assess gaps in existing code, outline the
   changes, and map acceptance criteria to verification. Keep the plan current.
4. Implement one feature at a time. Use TDD for behavior changes: reproduce the
   gap with a failing test, implement the behavior, then refactor.
5. Verify acceptance criteria, run the relevant checks, and inspect affected
   browser flows. Report results and remaining gaps before moving to the next
   feature. Passing existing tests alone does not establish completion.

Keep specs aligned with agreed behavior as it evolves. Surface conflicts between
specs and confirmed decisions; do not silently resolve them through code changes.
Preserve unrelated work already in the checkout.

## Commands and verification

Run from the repository root:

```sh
npm --prefix site ci
npm --prefix site start
npm --prefix site test
npm --prefix site run build
```

The local site runs at `http://127.0.0.1:4173`. Rebuild after source or content
changes; `site/dist/` is generated output. Edit source files instead.

For application or content changes, run tests and the build. For UI changes,
also check the affected desktop browser flows. Use configured lint, type, and
coverage checks when available; report checks that could not be run. Documentation
edits need link and consistency checks, not application tests.
