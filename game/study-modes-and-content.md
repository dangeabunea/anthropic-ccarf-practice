# Study modes and JSON authoring

Design proposal, 21 November 2026. The goal is to help CCAR-F candidates reason through unfamiliar problems. Authors should be able to change a clue, revise an explanation, or reorder incidents by editing content files. The examples below illustrate the proposed format. Mission names, field names, and example content are provisional.

## How students enter the game

Learners choose CCAR-F, the only exam offered at launch, on the landing page, then see all five domains and Exam Simulator. All five domains open. Domain shortcuts preselect the domain in the [shared challenge inbox](../specs/unified-challenge-inbox.md). Exam Simulator is unavailable. The Domain 3 page offers Practice Questions and Challenges. Other exams may be added later. The workflows below reflect the proposed setup.

Quizzes, meaning a separate activity for short concept exercises such as yes/no or matching, is deferred. Its timing and mechanics remain undecided. References here to a practice quiz describe a run of Practice Questions.

| Mode | Proposed student experience | Release scope |
|---|---|---|
| Practice Questions | Start or retake a quiz that randomly draws two distinct questions per objective and shuffles them together. Show the explanation after each submitted answer by default. | The full Domain 3 bank contains 30 questions across six objectives, yielding 12 questions per attempt. |
| Challenges | Open the in-game inbox and choose an active issue to investigate. Resolved issues move to the Archive, where learners can review their debriefs or start a fresh attempt. | Manually author three free challenges across the site. Show all published cases together and filter by their assigned domain. Some domains offer questions only. |
| Exam Simulator | Future proposal: take a timed mock, flag items for review, submit, and review results. | Visible on the CCAR-F overview with an Unavailable status at launch. Full mock follows coverage of the other domains. |

Mark each arrival **New** until opened. Return learners to the source folder and domain from the debrief.

Practice Questions across all domains and three scenarios in total are free without an email or account. Additional Challenges, the full Exam Simulator, and the User Prep Report are paid features marked **Unavailable**. The free release case selection and domain assignments remain open. Learners can take or retake a practice quiz independently of the challenges. Both are untimed. An interrupted challenge starts from its first step when reopened. An interrupted quiz starts a fresh run with a new random draw. Inbox and Archive progress stay in memory while the app page is open. Reloading or closing the page resets play state.

Serve the first iteration and its JSON content as static files. Question selection, scoring, scenario choices, and inbox updates run in the browser. Defer server-side gameplay storage, analytics, and waitlist collection until there is visitor interest. Include a **Leave feedback** button at launch; placement and submission flow remain to be agreed, as recorded in the requirements interview.

Each quiz question has one scored submission per run. Show the total score and the score for each objective on the current run's results screen. From objectives with missed questions, link to the applicable explanations and official documentation. Each new run draws from the full bank independently of answers in previous runs.

Build challenges around realistic software development incidents. Some incidents require a single exam objective to resolve. Others require several. Choose the launch cases around the incidents and broaden objective coverage as more cases are published. Each practice quiz already covers every Domain 3 objective. Use the evidence, competing fixes, and the team's constraints to make the decisions demanding. Aim for roughly 2–4 minutes of play per scenario, with the actual length driven by the incident during JSON authoring. Challenges are untimed.

The first three challenges include a focused case with clear clues, a more demanding single-objective case, and an advanced case that combines objectives. List the focused case first and make all three available. Difficulty is authoring metadata for the first release. The inbox will use its list order and defer difficulty and recommended-start labels. Revisit the same concepts in different situations in later batches.

When a learner chooses a wrong fix in a challenge, show what happens next in the scenario. Offer **Try again** and **Show a hint**. Give each decision one on-demand hint phrased as a question about a relevant clue. The final debrief explains the mistakes made, their consequences, and what now works because of the fix. Resolved issues, the Archive, and the cleared inbox show story progress. Defer project-readiness scoring and reward points for the pilot.

For each wrong option, an author should be able to explain which detail rules it out and under what circumstances it would work. Future ideas include linking a related challenge from a missed practice question or offering a fresh question after a challenge. For the future full mock, the proposal is to reserve unseen items and use the exam blueprint to weight domains.

## Content ownership

| Content | What the author edits |
|---|---|
| Campaign JSON | Stable ID, title, introduction, and the ordered `scenarioIds` list. Include only cases selected for this campaign. |
| Scenario JSON | One file per incident with its numeric `domainId`, briefing, difficulty, one or more exam objectives, evidence, actions, consequences, hints, transitions, and debrief. |
| Question bank JSON | Exam and guide metadata, task statements, questions, options, answers, explanations, and references. Use the [existing Domain 3 bank](../v1.0-july2026/practice-questions/domain3-questions.json) as the starting point. |

Link each scenario to the bank's existing task statement IDs for the objectives it covers. For example, `3.1` covers instruction hierarchy and scope. Keep IDs stable when editing titles or dialogue so links survive copy changes. The client supplies reusable interactions such as choosing an action or selecting a file. JSON supplies the choices, evidence, and outcomes for each incident. A new clue is a content edit. A new kind of interaction requires engine support.

## Worked example

**Incomplete, nonbinding format example:** this predates the full agreed challenge behavior. It does not define difficulty metadata, multiple-objective support, on-demand hints, or an attempt-specific mistake debrief. It also illustrates only one incident, not the full free challenge set. Agree the full JSON contract and content before implementing those features.

This single-incident example illustrates the file structure. To extend the campaign, add another scenario file and append its ID to the list.

```json
{
  "id": "project-rescue",
  "title": "Domain 3 challenges",
  "intro": "Help the engineering team get its Claude workflows working across fresh checkouts.",
  "scenarioIds": ["works-on-my-machine"]
}
```

In this incident, the student chooses what evidence to inspect. A weak lead gives truthful feedback and allows another attempt. The useful clue opens a bounded choice of fixes. The result tests whether the fix works for the next developer who joins.

```json
{
  "id": "works-on-my-machine",
  "domainId": 3,
  "title": "Works on My Machine",
  "difficulty": "introductory",
  "objectiveId": "3.1",
  "briefing": "Claude follows the team's testing conventions in Mara's checkout. Leo sees different behavior on the same commit.",
  "start": "investigate",
  "steps": {
    "investigate": {
      "prompt": "What do you want to inspect?",
      "actions": [
        {
          "label": "Read the CI log",
          "reveal": "All 84 tests passed. The log lists test results. It gives no details about either developer's local instructions.",
          "next": "investigate"
        },
        {
          "label": "Compare the two checkouts",
          "reveal": "Mara's untracked CLAUDE.md contains the conventions. Leo's fresh clone has no copy. Every developer on this repository needs the same conventions.",
          "next": "apply-fix"
        }
      ]
    },
    "apply-fix": {
      "prompt": "Where will you put the shared conventions?",
      "actions": [
        {
          "label": "Add them to Leo's personal instructions",
          "reveal": "Leo's next session picks them up. A third developer clones the repository and reports the original problem.",
          "next": "apply-fix"
        },
        {
          "label": "Commit them in the repository's root CLAUDE.md",
          "reveal": "The third developer receives the conventions on a fresh checkout.",
          "next": "resolved"
        }
      ]
    },
    "resolved": {
      "outcome": "success",
      "debrief": "The deciding clue was who needed the conventions. Keeping them with the shared project distributes them to future contributors."
    }
  }
}
```

## Authoring workflow

1. Outline a realistic incident, identify the exam task statements it exercises, and write the decisions the student should learn to make.
2. Draft the scenario in its own JSON file. Give each action a believable consequence, wrong fixes a recovery path, and each successful route a debrief that explains the fix and the mistakes made on the way.
3. Add its ID to a campaign if it belongs in the guided sequence. The challenge browser can open it directly.
4. Provide JSON Schema validation and editor completion. Check cross-file IDs, step targets, and whether a success step is reachable from the start.
5. Provide a direct scenario preview. An author should be able to edit a clue, reopen the incident, and exercise a mistaken choice, recovery, and success without replaying earlier incidents.

## Evaluation ideas for later iterations

Once collection is enabled, measure quiz and challenge completion rates from the activities learners start and finish. Show a short optional feedback form on quiz results and challenge debriefs. Ask about exam-prep usefulness, enjoyment, and suggested improvements. Offer an optional email waitlist for future domains. The [requirements interview](requirements-interview.md) defines the metrics and records the launch scope.

For a related challenge, an additional evaluation idea is to observe whether learners open it after missing a question, finish it, and answer a fresh question on the same objective. Ask which action or clue changed their reasoning.
