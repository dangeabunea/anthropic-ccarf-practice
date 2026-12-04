# Domain 3 prototype slice

The owner approved the [local demo scope](#d01-demo-scope-decision) on 24 November 2026.
The original three sample questions passed content review. The owner approved the [D03 incident script](#d03-incident-script-review) on 24 November 2026.

This spec describes the original demo milestone. The current practice sets are documented in [multi-domain practice](multi-domain-practice.md).

## Goal and scope

Let a learner try one complete challenge and 10 representative exam-style
questions, independently, so we can review the learning loop and presentation
before authoring the rest of Domain 3.

The demo includes `works-on-my-machine` plus questions `q31` through `q40`. Preserve the other scenarios and the full bank in the source.
A prototype content manifest selects the published subset; do not delete content.

The prototype visibly says **Prototype: 1 challenge · 10 sample questions**.
Its fixed sample applies to this milestone. The full
release calls for three free challenges across the site and a fresh randomized practice run of
two distinct questions per objective (currently 12 questions). Sample
questions cannot establish full Domain 3 coverage or exam readiness.

## Dependencies and decisions

- [Requirements](../game/Requirements.md).
- [Confirmed decisions](../game/requirements-interview.md), especially study
  modes, navigation, mistakes and recovery, and page-visit state.
- [Provisional content design](../game/study-modes-and-content.md): existing
  examples and schemas are not approved contracts.
- [Learning research](../game/game-learning-research.md): use evidence,
  consequences, and corrective feedback; do not equate completion with mastery.
- [Rose Studio](../game/visual-design.md) and existing character portraits.
- [Question bank](../v1.0-july2026/practice-questions/domain3-questions.json).

The full release adds a feedback timing choice before retakes. Both milestones
use the agreed exam and domain navigation.
The feedback collection destination remains unresolved and outside this slice;
settle it before the public launch rather than adding a nonfunctional button.

## Story P1 — Find the two activities

As a learner, I can reach Domain 3 and choose Practice Questions or Challenges
so that I can try either activity without completing the other first.

Acceptance criteria:

- Landing page identifies the site as unofficial and offers CCAR-F.
- CCAR-F overview shows all five domains and Exam Simulator. Only Domain 3 is
  selectable; the others show **Unavailable**.
- Domain 3 offers **Practice Questions** and **Challenges**, with the prototype
  content counts visible. No timed Domain 3 activity or separate Quizzes entry.
- No account, email, timer, or completion gate is required.

## Story P2 — Answer the sample questions

As a learner, I can answer 10 questions and get feedback so that I understand
both the correct principle and why plausible alternatives fail.

Acceptance criteria:

- Load `q31` through `q40` from external JSON through stable ID references.
  Do not copy their text into the UI code or derive the sample by array position.
- Display the current question number, objective, and required selection count.
- Render backtick-delimited commands, skill identifiers, file paths, and
  configuration literals as inline code in stems, choices, feedback, and review.
- Selecting the required number of choices submits the answer automatically. Highlight correct options in green and selected mistakes in red, with text labels on the choices. Show a small pixel-style checkmark or cross only in the explanation, including when the explanation is opened during results review. Partial selections remain editable.
- Score exactly one submitted answer per question; lock it after submission.
- On a correct response, show the question explanation. On a miss, explain each selected mistake, then list the correct choice or choices. Include the
  objective's official documentation link immediately after submission.
- All required choices must match for a multi-select answer to earn one point;
  no partial credit. Then allow the learner to continue.

### Original sample questions

Reuse the bank's full stems, options, explanations, and objective links. These
summaries are for review; the JSON bank remains the source of question content.

| ID | Objective | Situation and decision | Bank answer | Why include it |
| --- | --- | --- | --- | --- |
| `q01` | 3.1 | Spring Boot conventions work for the tech lead but not a new hire; choose where shared instructions belong. | A: commit project `CLAUDE.md`. | Connects practice to the challenge's core principle. |
| `q09` | 3.3 | Kafka listener conventions should apply only to matching Java files across backend modules; choose the rule setup. | B: a rule with `paths: ["backend/**/*Listener.java"]`. | Tests a different scope problem with plausible alternatives. |
| `q28` | 3.4 | Choose two of five backlog tasks suited to direct execution rather than planning. | C and E: the two fully specified validation changes. | Exercises multi-select scoring and judgment on a different objective. |

### D02 question review

Reviewed the stems, all 13 option explanations, answer keys and objective references on 24 November 2026.

- **q01 · A.** Committing project instructions distributes them with each checkout. A manual copy needs ongoing synchronization, a local project file is intended for personal use, and `/init` can only infer conventions from information available to the new developer. Corrected the claim that a personal file can never be version-controlled. [Claude Code instruction scopes and setup](https://code.claude.com/docs/en/memory)
- **q09 · B.** The listener glob in YAML frontmatter triggers loading on matching file access. An unconditional rule loads at startup, a module import applies more broadly, and skill selection depends on relevance. Revised the stem to test the loading trigger without implying automatic removal from context. [Path-specific rules](https://code.claude.com/docs/en/memory#path-specific-rules) and [skill selection](https://code.claude.com/docs/en/skills)
- **q28 · C and E.** Both validation tasks specify the edit and its test. The other three require decisions about service boundaries, transport or rollout. This is an application of the documented planning workflow to the scenario. Updated the objective link to the workflow and grounded the feedback in those decisions. [Plan before editing](https://code.claude.com/docs/en/common-workflows#plan-before-editing)

## Story P3 — Review the practice attempt

As a learner, I can review my current results and start again so that I know
which answers I missed and can study their explanations.

Acceptance criteria:

- After the 10th submitted answer, show total correct out of 10 and
  per-objective results for all six Domain 3 objectives. Do not show a readiness/pass prediction.
- Missed items link to their explanations and official documentation.
- A new sample attempt clears the previous answers and score. It uses the same
  10 questions for this prototype and makes no claim to be a fresh draw.
- Leaving an unfinished practice activity discards the attempt. Returning
  starts again. Reloading clears active play state. [Completed practice results](practice-results.md) persist separately.

## Story P4 — Investigate and resolve one incident

As a learner, I can investigate a team's inconsistent Claude Code behavior,
choose a fix, and recover from a mistake so that I learn to reason from evidence.

### D03 incident script review

**Works on my machine** · `works-on-my-machine` · objective 3.1 · introductory · untimed, about 2–4 minutes.

**Inbox message from Leo.** “Mara’s sessions follow our test conventions. Mine don’t, even on the same commit. Can you help before our next teammate joins? We need everyone’s ordinary sessions to pick them up automatically.”

**Investigation.** “Where would you look to explain the difference?”

| Evidence choice | What the learner finds | Continue to |
| --- | --- | --- |
| Open the latest CI log | “84 tests passed on this commit. The log lists the tests and their results. It has no record of which instructions either session loaded.” | Keep the evidence choices open. Reading the log records no mistake. |
| Compare the instructions in both sessions | “Mara’s session loaded the test conventions from her personal `~/.claude/CLAUDE.md`. Leo’s personal instructions have no test conventions. Both developers checked out the same repository, and it contains no shared copy.” | Show the finding before offering the fix decision. |

**Decision.** “Where should the team maintain its test conventions?”

| Choice | Consequence shown immediately | Debrief copy if this fix was tried |
| --- | --- | --- |
| Copy the conventions into Leo’s personal instructions | “Leo starts a new session and his next test follows the conventions. Your next teammate clones the repository. Their first test still misses the conventions.” | “Copying Mara’s instructions helped Leo because his sessions now load his own copy. The new teammate’s checkout contained neither personal file.” |
| Commit a test skill and run it during setup | “Leo invokes the skill during setup and gets a test that follows the conventions. The next day he starts a fresh session. The skill never loads during that task, and the conventions are missing again.” | “Committing the skill made it available to everyone. Invoking it supplied the conventions for the setup session. The later session needed them too, even though the skill wasn’t invoked.” |
| Commit the conventions in the repository’s root `CLAUDE.md` | “Your new teammate clones the repository and starts Claude Code at its root. The session loads the team’s instructions. Their first test follows the conventions.” | Open the resolution debrief below. |

After either mistaken fix, keep the consequence visible and offer **Try again** and **Show a hint**. Try again returns to the same decision. Show a hint reveals “Which location will give the next contributor the conventions when they clone the repository?”

**Resolution debrief.** “The same commit gave Mara and Leo the same code. Only Mara’s session loaded the test conventions, and they came from her personal file. You committed the conventions in the root `CLAUDE.md`, so each checkout carries the team’s copy and Claude Code loads it when a contributor starts a session there.”

Append the matching debrief copy for each mistaken fix tried in this attempt. A first-try resolution goes straight from the shared explanation to the official reference and **Return to inbox**. Learner reference: [How Claude remembers your project](https://code.claude.com/docs/en/memory).

**Review note, 24 November 2026.** The skill consequence describes one observed fresh session. Claude Code can also invoke a skill when relevant, so the lesson turns on whether the conventions load consistently across ordinary sessions. [Official skill invocation documentation](https://code.claude.com/docs/en/skills#control-who-invokes-a-skill)

Acceptance criteria:

- Evidence is available before the fix decision; character reactions do not
  reveal the answer in advance. Use the approved Leo/Mara identities.
- Each wrong fix shows its consequence, then **Try again** and **Show a hint**.
  It does not resolve the challenge or immediately skip back to the choices.
- The hint is hidden until requested: “Which location will give the next
  contributor the conventions when they clone the repository?” One hint for
  this decision; requesting it does not change the outcome or score.
- Correct resolution opens a debrief explaining the clue, the successful fix,
  and only the wrong fixes actually chosen in this attempt, with their
  consequences. Link the relevant official documentation.
- Do not award points, readiness scores, or penalties for retries.
- Leaving an unfinished challenge causes it to start at the briefing when reopened.

## Story P5 — See progress in Inbox and Archive

As a learner, I can find the challenge message, archive its resolution, and
replay it so that the story has a visible beginning and end.

Acceptance criteria:

- The [unified inbox](unified-challenge-inbox.md) includes this message marked **New**.
  Opening it removes the New marker.
- First resolution moves it to Archive. The debrief offers **Return to inbox**.
  Return links preserve the source folder and domain. The cleared inbox links to Archive.
- Archive allows rereading the most recently completed attempt's debrief and
  starting a fresh attempt with no remembered decisions or hint state.
- A replay remains a separate attempt and does not create another archived
  challenge. Keep the prior completed debrief until the replay is completed.
- Resolution and read status survive internal navigation for this page visit;
  reloading resets to the opening Inbox. Only [completed practice results](practice-results.md) use local storage.

## D04 prototype content contract

The [version 1 manifest](../site/content/prototype.json) is the publication list. Resolve each nonempty list in its given order. Reject unsupported versions, repeated IDs and missing targets. The full bank and unpublished incidents stay in source.

The [complete scenario example](../site/content/scenarios/works-on-my-machine.json) is the authoring source for the D03 script. Keep IDs stable when editing copy. Each scenario has an ID, numeric `domainId` from 1 to 5, title, difficulty, positive estimated minutes, one or more objective IDs, participating character IDs, a sender among those characters, briefing, start step ID and ordered array of steps. Objective IDs resolve against the assigned domain’s question bank and character IDs against the portrait registry.

| Step type | Required fields and transitions |
| --- | --- |
| `evidence` | An ID, prompt and options. Each option has an ID, label, reveal and next step ID. Start on evidence. Evidence may lead to evidence or a decision. A reveal records no mistake. |
| `decision` | An ID, prompt, hint and options. Every option has an ID, label, boolean `correct` and consequence. A correct option advances to a resolution or a subsequent decision, as in [Elena’s CI review](buried-review.md). A mistaken option has a `retry` pointing to this decision and a `mistakeDebrief`. Show the consequence before retry. Reveal the hint on request. |
| `resolution` | An ID, debrief and one or more labeled HTTPS official documentation references. Resolution ends the attempt. |

Require nonblank text, unique step IDs per scenario and unique option IDs within each step. Every decision offers both success and recovery. All steps must be reachable from the start and every reachable step must have a route to resolution. Attempt data belongs to the player. Identify a tried mistake by its step and option IDs and a requested hint by its decision ID.

The static catalog carries the selected questions with their original options, answer keys and explanations, the objectives needed by the selection, published scenarios, and campaign membership limited to published IDs. The team roster includes participating characters and any additional registry entries selected by the manifest’s optional `featuredCharacterIds`. Each carries a name, portrait filename, and role when available. Each question references an existing objective and answer options. The build checks the referenced portrait files and copies them beside the catalog, where the static server can serve them directly.

## D01 demo scope decision

Approved as proposed on 24 November 2026.

| Scope item | Approved learner experience |
| --- | --- |
| Incident | Open **Works on my machine** (`works-on-my-machine`) from the Inbox and investigate shared project instructions (objective 3.1). |
| Practice sample | Each attempt presents `q31` through `q40` in order. |
| Feedback | Show explanations immediately after each scored submission, including on retakes. |
| Archive replay | Start each replay fresh. Keep the previous debrief available until the replay finishes, then replace it in the same Archive entry. Reload resets the page visit. |
| Inbox completion | Resolving the full published set shows **Inbox cleared** and a link to Archive. |

D04 uses the approved incident script to settle the JSON contract. See the [ordered tasks](../plans/domain3-prototype-slice.md#ordered-poc-tasks).
