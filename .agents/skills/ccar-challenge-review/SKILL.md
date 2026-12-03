---
name: ccar-challenge-review
description: Review authored CCAR-F challenges in this repository for learner clarity, exam-guide alignment, and consistency of code and evidence across scenes.
---

# Review a CCAR-F challenge

Read the scenario JSON, its spec or plan if present, and the [authoring contract](../../../specs/challenge-authoring-schema.md). Resolve the shared resources used by the scenes under review. For a standalone audit, report findings. During authoring, fix findings within the requested scope and recheck affected scenes. Surface conflicts with confirmed behavior for the author to resolve.

## Follow the learner's route

Trace the briefing, evidence, graded decisions, feedback, retries, and debrief in learner order. For a narrow edit, include earlier evidence and later explanations that depend on the change.

- Check that the briefing states the problem, the task, and what success looks like. Keep requirements, terminology, and facts consistent through resolution.
- At each decision, check that learners can access enough evidence to distinguish the accepted choice from plausible alternatives. Check that choice labels are understandable when code previews are closed.
- Check that hints point to an available clue while leaving the decision to the learner. Feedback should explain the consequence of the selected action. The debrief should connect the fix to the evidence and explain why it works.

Check that the question directly precedes its answer controls after the evidence. For a code repair, inspect the proposed snippet and accepted patch. Check that results appear after the action that produces them.

## Verify the exam rationale

Map each graded decision to a task statement in the [July 2026 CCAR-F exam guide](../../../v1.0-july2026/exam-guide.pdf) or the edition specified for the case. Record the edition, objective ID, and page. Verify that the graded choice, feedback, and debrief teach the behavior described by that objective. Use official Claude documentation for implementation claims the guide leaves open. Flag unsupported claims and citations you could not verify.

## Trace the code and evidence

- Trace the original behavior through the choice snippets, accepted patch, rerun, and debrief. Check the file paths, identifiers, inputs, state, and outputs that matter to the learner's decision. Account for deliberate differences between the original, distractors, and accepted patch.
- Compare each excerpt with the code version it represents. Where several scenes show the same full file and the schema supports references, prefer sharing the file via `resources.files` and `fileId`. For partial excerpts, check the selected lines and verify that any omissions preserve the meaning.
- Check that the accepted fix produces the stated result with the scenario's inputs. Use an existing focused test or safe local fixture when practical. Record whether you ran the code or traced it by inspection.

In [Incomplete defect triage](../../../site/content/scenarios/incomplete-defect-triage.json), compare the `review-tool-fix` excerpt against `corrected-triage`, then check that the `resolved` diagram and debrief describe the same control flow and tool-result handling.

## Report the review

For each finding, give the scene ID and field or file location, explain the learner impact, and propose a concrete correction. Lead with issues that change the correct answer or make a required action ambiguous. Include exam citations and identify unverified behavior. When changing a playable case, use the [authoring skill](../ccar-exam-challenge/SKILL.md) for publication and browser verification.
