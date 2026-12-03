---
name: ccar-exam-challenge
description: Turn notes, stories, or interviews into playable CCAR-F challenges in this repository. Diagram the scenario JSON taxonomy, ordered sections, resources, and transitions for review before authoring or revising a case.
---

# Author a challenge

## Discover the current contract

On each authoring task, start from the repository's [project guidance](../../../AGENTS.md) and [challenge authoring contract](../../../specs/challenge-authoring-schema.md). Follow their current schema link and relevant JSON Schema references. For an existing case, also inspect its own schema association before editing it. Preserve its version unless a migration is requested or necessary for the agreed interaction.

Read the [publication manifest](../../../site/content/prototype.json) and open the closest published scenario for the interaction you need. Look up cast IDs in the [character registry](../../../site/assets/characters/characters.json). For an unfamiliar interaction, trace the [scene catalog](../../../site/content/scene-catalog.json) entry through the [publisher](../../../site/scripts/publish.mjs) and the [player](../../../site/src/challenge-view.ts). A design preview can illustrate an idea before the player supports it. If a file moves, find its replacement through the repository README, build entry point and their imports.

## Diagram the JSON structure first

For a new case or a structural revision, make a **screen diagram the first design deliverable**. Show it inline before interviewing the author, drafting full copy, or changing playable content. Even with incomplete notes, draw a proposed route and mark uncertainties where they occur. For isolated copy fixes, edit directly. Reuse a current, approved diagram when supplied.

Read the [worked JSON diagram and interview guide](references/screen-review.md). Make the **actual JSON hierarchy** the diagram. Use Mermaid or an indented text tree with arrows. Root it at the scenario. Identify screens by `steps[].id`, exact `type` and any `sceneId`. Expand each screen into its ordered fields, nested arrays, discriminators, formats, resources and controls. Pair paths with short content summaries. Label every edge with its owning field, option ID where applicable, outcome and destination. Separate player states from authored objects. Resolve schema references and check the player before promising an interaction.

Use the diagram as the interview surface. State the exam objective and decision. Trace what distinguishes the best answer from each plausible mistake using only evidence available at that point. Flag guesses, contradictions, missing clues and unsupported mechanics by screen or edge. For a missing mechanic, explain the smallest reusable change and any supported alternative.

Group consequential questions into one short review with recommended answers and their effects. Invite approval or edits by handle. Wait for review before implementation unless the user already approved the route or explicitly requested proceeding without a pause. Respect design-only requests. Carry answers into the same diagram, preserve handles, and highlight changes. Reopen only decisions affected by new information. Settle scope changes before implementing.

## Author the reviewed route

Keep the current diagram in the feature spec or existing plan and link to it from the other when applicable. Use actual step IDs or record their mapping. Keep diagram labels and author-only answers out of learner copy.

Author the agreed route in scenario JSON using the active schema. Keep one-use evidence with its scene. Reference a shared resource when several scenes need the same underlying object. Keep personal files distinct even when their display paths match. Preserve stable IDs when revising. Write feedback that explains the consequence of the learner's choice using evidence they could have found.

Write each decision prompt as the question immediately above the choices. Put setup and evidence in context and excerpts so the learner reads them first. Show code changes with choice snippets. When the learner should test a fix, confirm the accepted answer before the action that reveals the test results.

## Review the authored content

After drafting or revising learner-facing content, apply the [challenge review skill](../ccar-challenge-review/SKILL.md) before final verification. Review a new case end to end. For an edit, follow the affected scenes and the evidence, snippets, or explanations they depend on.

## Verify the learner's route

Compare the authored route with the reviewed diagram in both directions. Account for every screen, ordered section, resource, choice destination, feedback state and retry target. Trace each branch to resolution and check for premature reveals. Correct drift or surface a changed decision to the author.

Use the repository test and build commands. The publication manifest determines which cases the build exercises. For an unpublished draft, exercise the actual publisher with the case selected in a test or an in-memory manifest. Keep its intended publication status. For a playable change, follow the route in the browser from briefing to resolution, including the relevant evidence, a plausible mistake and retry. Report the scenario location, checks performed, and any scene that still needs implementation.
