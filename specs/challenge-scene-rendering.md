# Challenge scene rendering

All published challenges use the [v3 authoring schema](../site/content/schemas/challenge-v3.schema.json). A briefing or workflow step supplies an ordered list of sections. The section type describes the presentation. The step type describes the interaction and progression rules. The [authoring contract](challenge-authoring-schema.md) provides a complete example.

## Responsibilities

| Layer | Responsibility |
| --- | --- |
| Publisher | Validate the authoring schema and the workflow graph, resolve shared files and cast references, compile code highlighting, and build the runtime sections and control data from the same authored choices. |
| Workflow engine | Own the current step, inspection state, grading, retry, feedback, and the saved resolution. |
| Challenge player | Compose authored sections with attempt state. For example, a recovery screen composes feedback, an optional hint, and actions. Live and archived resolutions supply state to the same resolution sections. |
| Scene renderer | Render every section in sequence through the typed [section registry](../site/src/challenge-sections.ts). Apply shared presentation and expose learner actions through the player’s action hooks. |

The registry covers headings, text, questions, dialogue, excerpts, support tickets, QA cases, terminals, choices, checkbox decisions, pull request reviews, commit previews, outcomes, mistakes, and references. The player supplies sender details, feedback, hints, navigation actions, and the decision evidence wrapper. The standalone preview uses its own [scene catalog](../site/content/scene-catalog.json) to validate preview interactions.

## Acceptance criteria

- The six published v3 scenarios preserve stable IDs, transition and retry targets, the order in which evidence appears, and debrief content in Archive.
- A QA case shows bold **When:** and **Expected:** labels, plus **Actual:** when provided. It supports the existing escaped inline formatting and follows its position in the scene.
- The player uses the same renderer for the briefing, current investigation, finding, recovery, live resolution, and archived resolution. Focus lands on the feedback, hint, heading, or evidence appropriate to the current screen.
- Adding supported content uses JSON alone. A new section type gets a schema definition, a registry entry, and tests for validation and rendering with different data.

## Adding a section type

Add its payload to the v3 schema and its contract to the typed registry. Reuse shared components for existing content formats. Update placement rules if the section introduces new controls or depends on a particular phase. Resolve shared files and check cross-references in the publisher. For an interactive section, report actions through the player and keep progression rules in the engine. Add a valid and invalid authoring fixture, focused renderer tests, and an integration check with a published scenario.
