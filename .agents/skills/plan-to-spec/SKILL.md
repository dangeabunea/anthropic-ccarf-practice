---
name: plan-to-spec
description: Prepare a human-reviewed feature plan with concrete code snippets, or implement an approved plan using TDD. Use when the user requests the plan-to-spec workflow.
---

# Plan to Spec

## Choose the entry point

- For planning, follow steps 1–6.
- For “implement this plan,” including in a separate task, start at step 7.
- After saving an approved plan, continue to implementation only when requested.
  Otherwise leave it ready for a separate task.

## 1. Read the spec

Read repository orientation, applicable AGENTS.md instructions, the feature
spec, and its relevant dependencies. Identify scope, acceptance criteria,
confirmed decisions, unresolved questions, and required content/data contracts.

Existing code and tests describe implementation, not intended behavior. If the
spec is missing, locate it or ask which feature to specify. Refine a draft spec
during the interview as needed.

## 2. Launch a code-analysis subagent

Launch one read-only subagent to analyze the code against the spec. Give it the
repository location, relevant spec, and applicable repository instructions.
Request:

- Relevant files and reusable components.
- Implementation gaps mapped to acceptance criteria, with file references.
- Existing tests and verification commands.
- Technical constraints, conflicts, and open questions.

The subagent must not edit files or implement the feature. Review its findings
and inspect key files yourself. Wait for the report before finalizing interview
questions and the plan. If subagents are unavailable, explain the limitation and
analyze directly without claiming a subagent ran.

## 3. Interview the human when needed

Skip the interview when the spec and analysis settle the relevant decisions.
Otherwise ask focused questions, preferably one at a time, about behavior,
scope, content contracts, and consequential tradeoffs. Offer recommendations
when useful. Continue independent analysis while awaiting answers.

Use stated assumptions for routine technical details. Resolve behavior-changing
assumptions with the human before implementation; silence is not agreement.
Record agreed decisions in the spec when the current mode permits editing.
Surface conflicts with confirmed requirements rather than resolving them in code.

## 4. Enter Plan mode and prepare the plan

Enter actual Plan mode when the host supports the transition. A skill cannot
switch a host-controlled collaboration mode itself. If switching is unavailable,
explain this and conduct an explicit planning phase without claiming Plan mode
is active. Respect the current mode's restrictions, including file-write limits.

Prepare a concrete plan containing:

- Scope, exclusions, and a link to the spec.
- Agreed assumptions and implementation gaps.
- Intended changes organized by file, including content contracts.
- Ordered implementation steps.
- Acceptance criteria mapped to tests and other verification.
- Initial failing tests and the TDD approach.
- Required commands and affected browser flows.
- Material risks and unresolved questions.

### Include real code for review

Show proposed code snippets for material changes using actual repository paths,
language, types, interfaces, and existing APIs. Include behavior tests and their
assertions, core logic, changed public interfaces, important call sites, and
concrete JSON/schema examples when contracts change.

Use fenced code blocks with language labels. Show before/after snippets when
useful. Do not substitute pseudocode, empty bodies, TODOs, or prose for logic
the human needs to review. Omit boilerplate and unchanged code where appropriate.

Explain how each snippet fits into the implementation. Distinguish proposed code
from existing code. Do not claim snippets were executed or validated unless they
were. Approval settles behavior and consequential design choices; routine code
details can evolve during TDD. Planning snippets do not replace observing a
failing test during implementation.

Present the complete proposed plan for review. Do not begin implementation.

## 5. Human reviews the plan

Ask the human to approve or revise the concrete plan, then wait. Explain that
this gate comes from this skill, link this SKILL.md, and quote:
“Human approval of the concrete plan is required before implementation.”

A revision request is not approval. Update the plan and return it for review.
Do not infer approval from silence or elapsed time. Honor approval already given
for the exact current plan without asking again.

## 6. Save the approved plan and handoff record

After approval, save the reviewed plan using repository conventions, such as
`plans/<feature>.md`. Ensure it matches the approved version and reconcile agreed
spec changes. Include:

- Spec link, approval status, and an accurate date.
- Agreed scope, decisions, steps, reviewed snippets, and verification criteria.
- Repository identity, branch, and commit analyzed when available. Note relevant
  uncommitted changes; a commit ID alone does not describe a dirty checkout.
- Relevant files, prerequisites, and exact verification commands.
- Necessary context and unresolved blockers for a separate implementation task,
  without relying on chat history.

The spec owns intended behavior; the plan owns implementation choices. Record
observed verification results separately from proposed checks, using a clearly
identified section of the plan unless repository conventions specify otherwise.

If the current mode prohibits writing, request the supported transition and wait.
Provide the saved plan's path. Continue only if implementation was requested.

## 7. Check the handoff and establish the baseline

This step can run in the planning task or a separate implementation task.
Read the saved plan, linked spec, applicable repository instructions, and
relevant current code. Confirm approval. An explicit instruction to implement
the exact presented or saved plan counts as approval unless the human states
otherwise.

Compare the handoff record with the current checkout. Identify changed files,
requirements, prerequisites, or APIs that affect the plan. Resolve routine
differences autonomously. Present behavior-changing or scope-changing revisions
for review before implementing those revisions; continue unaffected approved work.

Before editing, run relevant existing checks when practical. Record commands,
results, and pre-existing failures so later failures can be distinguished from
regressions. Do not expand scope to fix unrelated baseline failures. If a failure
prevents meaningful verification, report the blocker and what would unblock it.

## 8. Implement using TDD

For each behavior change:

1. Write a meaningful test for an acceptance criterion.
2. Run it and observe a failure caused by the missing or incorrect behavior.
3. Implement the smallest clear change that passes.
4. Refactor while keeping the relevant tests green.

Use existing tests when they already reproduce the gap. Environment or test-setup
failures do not satisfy the failing-test step. Documentation and cosmetic changes
do not need artificial failing tests.

Use reviewed snippets as the intended approach, adapting routine details to
current code without changing approved behavior. Keep domain behavior separate
from UI, storage, and content loading. Validate external content contracts and
references where applicable.

For UI changes, inspect affected browser flows and use appropriate interaction
tests when practical. Keep plan progress and observed verification results current.
Run required repository checks and verify acceptance criteria. Review material
behavior or scope changes with the human before implementing those changes.

## 9. Review the final diff and acceptance evidence

Review the complete feature diff against the approved scope, including new files.
Check for accidental edits, missed integration points, weakened tests, and
unnecessary dependencies. Distinguish feature changes from pre-existing work.

Mark each acceptance criterion **verified**, **unverified**, or **blocked**, with
supporting test, command, or browser evidence. Record remaining gaps and checks
that could not run. Re-run affected checks after any fixes made during this review.

Report what changed, the verification results, and material limitations. Do not
claim completion from existing tests alone or mark unverified criteria complete.
Commit or publish only when authorized.
