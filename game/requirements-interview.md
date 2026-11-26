# Requirements interview

This document records confirmed decisions and open questions from requirements interviews. It supplements Requirements.md and will inform the specifications. Suggestions are not confirmed requirements until agreed.

## Historical session handoff - 21 November 2026

The instructions below describe the requirements phase on that date. Read them as historical context. Later confirmed decisions settle parts of the scope; the current workflow is in [AGENTS.md](../AGENTS.md). Remaining behavior and content questions must still be settled before their implementation.

- Continue the requirements interview one question at a time. Do not begin implementation or mission/story design yet.
- Focus requirements and the first release on Domain 3. Revisit other domains and the full certification mock after refining Domain 3.
- Use the confirmed Domain 3 behavior to write acceptance criteria and the JSON authoring specification.
- Read this document with [Requirements.md](Requirements.md), [game-learning-research.md](game-learning-research.md), and the [study modes proposal](study-modes-and-content.md). The original overview also has visual, character, technical, testing, and licensing requirements to refine.
- Goal: settle requirements sufficiently to create specifications and acceptance criteria, then define story/activity content and JSON configuration before game implementation.

## Confirmed decisions

### Character artwork - 24 November 2026

Use fine pixel art for characters, with a retro/modern game feel. Keep the approved base portraits as identity references. This supersedes the earlier smooth-contour character direction. The [visual guide](visual-design.md) and [character asset notes](../site/assets/characters/README.md) record the current direction.

### Naming - 24 November 2026

Drop the Project Rescue name. Use descriptive activity labels such as **Domain 3 challenges**, without a separate campaign brand. Keep the challenges and their content IDs; this is a naming change.

### Study modes - 21 November 2026

The Domain 3 release covers Practice Questions and Challenges. Exam Simulation is planned for the full certification mock.

1. **Practice Questions** - each new practice run randomly draws two distinct questions per objective from the domain's full question bank and shuffles the combined set. The number of objectives determines the quiz length. Domain 3 currently has six objectives and 30 questions, so each run has 12 questions.
2. **Full timed practice exam** - a timed mock for the complete certification. Revisit it after refining Domain 3 and developing coverage for the other domains.
3. **Challenges** — playable software development scenarios that let students apply the exam concepts and see the consequences of their decisions. The story sequence and activity formats remain open.

Learners can start a practice run or play the challenges in either order. Each is available independently.

Only exam simulation uses a timer. Domain 3 Practice Questions and Challenges are untimed.

### Activity scope clarification - 24 November 2026

Launch Domain 3 with **Practice Questions** and **Challenges** only. **Quizzes** means a separate future activity for short concept exercises, such as yes/no and left-to-right matching. Defer that activity and its timing decisions; do not add a Quizzes menu entry at launch. References below to a practice quiz or practice run describe Practice Questions.

### Navigation - updated 24 November 2026

CCAR-F is the only exam offered at launch. Other exams may be added later. Learners select CCAR-F on the landing page to open a list of all five domains. All five domains are selectable from the home page and overview. Each has an inbox, including domains without published challenges. Empty unpublished inboxes say **No challenges yet.**

The Domain 3 page has two direct entries: Practice Questions and Challenges. **Exam Simulator** appears on the CCAR-F overview alongside the domains, marked **Unavailable** at launch. It represents the future full timed certification mock, not a Domain 3 activity.

Challenges opens an in-game inbox where new challenge messages arrive.

### Leave feedback - 24 November 2026

Include a **Leave feedback** button in the launch menu design. This updates the earlier blanket deferral of learner feedback. Placement, destination, form fields, and how submissions are delivered remain open. Do not implement a collection service until these are settled. Analytics, waitlist signups, and automatic post-activity feedback forms remain deferred.

### Challenge inbox and completion - 21 November 2026

The 24 November study materials decision supersedes the case count and batch delivery below.

- Publish five challenges in the Domain 3 pilot. Place three in the opening inbox and deliver the other two after the learner resolves any two of the opening challenges. Learners can open any active challenge.
- Move each resolved challenge to the Archive. Learners can reread its debrief or start a fresh attempt from the Archive.
- When resolving a challenge leaves one active challenge, immediately deliver the next batch of up to two queued challenges. Keep the remaining open challenge available alongside the new arrivals. Use challenge resolution as the delivery trigger.
- Mark newly delivered challenges **New** in the inbox until the learner opens each message. Offer a return to the inbox from the debrief so learners can see the new arrivals.
- When the learner resolves every challenge in the published Domain 3 set, deliver a congratulations message in the same inbox.
- Count the first resolution of each challenge toward batch delivery and completion of the published set. Keep Archive replays as separate attempts.

### Challenge scope and realism - 21 November 2026

- Include both challenges focused on one Domain 3 objective and challenges that require several objectives to resolve.
- Start from a realistic software development incident. Map each challenge to the objectives that learners apply to investigate and resolve it.
- Choose the objectives for the manually authored challenges based on the incidents. Broaden challenge coverage as more cases are published. Each practice quiz covers all Domain 3 objectives.
- Build difficulty through interpreting evidence, weighing plausible fixes, and dealing with realistic constraints and consequences.
- Aim for roughly 2–4 minutes of play per scenario. Challenges are untimed. Use the needs of the incident to decide its actual length when authoring the scenario JSON.
- Open with three cases: a focused case with clear clues as the recommended start, a more demanding single-objective case, and an advanced case that combines objectives. Make all three available from the start.
- Revisit concepts in new situations in later batches so learners practice recognizing when to apply them.
- Record each challenge's difficulty in its scenario JSON for authors. Use the order of the campaign's `scenarioIds` list to determine when challenges arrive. The first three form the opening inbox, with the intended starting case listed first. Defer difficulty and recommended-start labels in the launch inbox.

### Challenge mistakes and recovery - 21 November 2026

- When the learner chooses a wrong fix, continue the scenario long enough to show its practical consequence, then give the learner a chance to revise the decision within the same attempt.
- After showing the consequence, offer **Try again** and **Show a hint**. Reveal the hint only when requested. Provide one hint per decision as a question that points the learner to a relevant clue.
- At the end of the challenge, explain what went wrong for the choices made in that attempt, why they caused the observed consequences, and how the correct fix addresses the issue.

### Audience and purpose — 17 November 2026

- Students are generally expected to know the exam material before starting.
- The game is an exam preparation experience that reinforces and assesses existing knowledge.
- Exam-style questions and other testing methods should help students prepare for the exam and pass with confidence.
- The interview proceeds one question at a time.

### Gameplay and assessment - 17 November 2026

- Existing exam-style questions are the core of the experience, supplemented by additional challenges.
- The experience should feel like a fun, visually appealing game.
- Questions and challenges should help students understand realistic software development contexts as well as prepare for the exam.
- At the end, students should see what they know and where their knowledge gaps are.
- Students can take and retake the randomized practice quiz independently of the challenges.

### Worlds and adaptable content - 17 November 2026

- Each exam domain should have its own world with a distinct setting.
- The first release covers Domain 3 only. Refine it before proceeding with the other domains.
- Questions are external JSON content and may be added or changed. The game must accommodate those changes without depending on a fixed question count or a bespoke game implementation for each question.
- Students should progress through the content in a logical way. The 21 November challenge inbox decisions above settle launch batch delivery and completion; broader world and mission progression remains open.
- Worlds contain missions with ordered activities; actual mission boundaries and stories remain to be designed.

### Content structure - 17 November 2026

- Keep question content separate from world and mission definitions.
- Mission definitions reference question IDs and can mix questions with other activity types in an explicit order.
- World definitions organize missions and their suggested sequence.
- This structure should allow content, ordering, and game presentation to evolve in response to user feedback.
- The user accepted the proposed structure in principle; the exact JSON schemas remain to be specified.

### Incorrect answers and review - 17–21 November 2026

- In immediate-feedback practice, tell the student when an answer is incorrect. For challenges, use the consequence and recovery flow above.
- Explain why the selected answer is incorrect and the practical harm or consequences of applying that approach in a software development context.
- Provide a link to the relevant official documentation so the student can study it later.
- Show the current run's total score and a score for each objective. Make objectives with missed questions easy to identify and link learners to the applicable explanations and official documentation.
- Limit question-level answers to the current run for scoring and reviewing its results. Draw questions afresh on each new run using the two-per-objective rule, independent of earlier answers.
- Related challenges and additional practice based on earlier misses are deferred ideas.

### Learning, progress, and activity variety - 17–21 November 2026

- Focus the pilot on learning. Defer the fictional project-readiness score and reward points.
- Show story progress through resolved issues, the Archive, and the final inbox message. Use the debrief to explain what improved because of the fix. Use quiz results by objective to guide exam study.
- Exam-style questions remain the primary activity. Additional activity types should provide variety and reinforce the concepts covered in a mission.
- Supplementary activity content may live in additional external JSON files, referenced by mission definitions.
- Candidate formats suggested by the user include matching items between two columns and quick yes/no questions, with Duolingo as inspiration for variety. The 24 November activity scope clarification defers this separate Quizzes activity and its timing decisions. Launch activities are Practice Questions and Challenges only.

### Content definition before implementation - 17 November 2026

- Before implementing the game, clearly define the questions, supplementary challenges, and their integration into the story as JSON configuration consumed by the game.
- Settle the remaining requirements first, then design the stories and activities and agree their JSON structures and content before implementation begins.
- Matching, yes/no rounds, and similar formats are recorded ideas. Define their mechanics during activity design.

### First release platform, hosting, and play state - 17–21 November 2026

- Deliver an online, web-based proof of concept for Domain 3.
- The full Domain 3 release is free to use and targets desktop/laptop browsers. Mobile support is outside the initial scope.
- Use static hosting for the first iteration's site and JSON content. Run question selection, scoring, challenge decisions, inbox delivery, and Archive replay in the browser.
- If a learner leaves an unfinished challenge, reopening it starts at its first step. Leaving an unfinished quiz discards that attempt. Starting a quiz again draws a fresh set of questions.
- Keep inbox deliveries, resolved challenges, and the Archive in memory while the app page is open. Reloading or closing the page resets play state to the opening inbox and a fresh start.
- Launch with the browser experience and static files. Defer server-side gameplay storage, analytics, and waitlist signups until there is visitor interest. The 24 November Leave feedback decision adds a launch button; its submission flow remains to be agreed.
- Consider mobile support and saved progress after evaluating the pilot.

### Free access - 21 November 2026 (access scope revised 24 November)

- Let visitors use all Domain 3 quizzes and challenges for free, with no email or account required.
- End practice runs with quiz results and challenges with a debrief. Defer automatic post-activity submission forms. The launch Leave feedback button has a separate submission flow to be agreed.

### Study materials and access - 24 November 2026

This decision supersedes the earlier blanket free-access statements for Domain 3. The Domain 3 pilot remains the first delivery milestone.

- Host free Practice Questions for all five domains. Keep free practice and the three free scenarios accessible without an email or account.
- Manually author three free challenges across the site. Some domains will offer questions only. Additional Challenges, the full Exam Simulator, and the User Prep Report will be included in Hero’s Expansion Pack for a one-time payment of €14.99. Mark all three **Unavailable** for now.
- Add a condensed exam cheat sheet for quick review of tips, tricks, traps, and details to watch for. Its access tier is undecided.
- The free scenario selection, domain placement and Inbox completion behavior for the selected cases, and paid rollout timing remain open.

### Unified Challenges inbox

On 26 November 2026 the shared mailbox superseded the earlier per-domain inboxes, staged delivery, and final congratulations message.

- Home and the CCAR-F overview open All domains. A domain page opens the same inbox with that domain selected. Use a labeled dropdown with all five domains for both Inbox and Archive.
- Show every published case immediately in manifest order. Use a Rose Studio mail client with pixel-art portraits and clickable rows that open the briefing.
- Keep resolved cases in Archive for debrief and replay. Retain the source folder and domain on return. Count each resolved case once. Show **Inbox cleared** after resolving the full published set, with a link to Archive.
- Keep progress within the page visit. The [feature specification](../specs/unified-challenge-inbox.md) records navigation, content metadata and the empty-folder states.

### Practice feedback and configuration - 17–21 November 2026

- By default, show the answer explanation as soon as the learner submits each answer in a practice quiz.
- Score one submitted answer per question per run. Once the learner submits it, they can read the explanation and move on.
- Before a retake, offer a visible choice between feedback after each answer and feedback after submitting the entire attempt.
- Prefer configuration for content and supported behavioral choices so the creator can adjust the experience without changing application code.
- Distinguish creator-managed game configuration from student-facing preferences; not every internal setting needs a player control.
- Candidate creator settings include activity ordering and defaults for supported modes. The exact configuration surface and schemas remain to be specified.
- Configuration can select and tune implemented behaviors; fundamentally new activity types or mechanics may still require code changes.

## Content design still to settle

The launch activity scope and inbox progression are agreed above. The following content-design work remains before implementation of the corresponding features; existing prototype scenarios and proposal examples do not establish approved stories or JSON contracts.

- Brainstorm actual missions and stories after the other requirements are settled, then create the world and mission JSON content.
- Determine the mapping of existing questions to missions during that work.
- Define and agree the launch challenge JSON contracts and content before implementing their behavior. Supplementary activity formats and their rules remain deferred to later releases.
- Do not treat deferral as agreement on specific stories, mission names, or automatic question placement.

### Measurement, feedback, and waitlist

Revisit analytics, automatic post-activity feedback forms, and waitlist collection once Domain 3 has visitors. The launch Leave feedback button is covered by the 24 November decision above; its submission flow remains open. Keep gameplay independent of any collection service. The 24 November study materials decision records the expansion pack price and included features.

| Metric | How to count it |
|---|---|
| Practice quiz completion | Unique quiz attempts that reach results divided by unique attempts started. |
| Challenge completion | Unique challenge attempts that reach the debrief divided by unique attempts started. Report this for each challenge. |
| Feedback | Track views and submissions of the completion feedback form to calculate the response rate. Review responses on exam-prep usefulness, enjoyment, and suggested improvements by activity. |
| Future-domain interest | Count unique optional waitlist signups. |

- Count each attempt once. Reopening an interrupted activity starts a new attempt. Collect activity metrics separately from waitlist emails.
- Once feedback collection is enabled, show a short optional form after each completed practice run and challenge. Ask about usefulness for exam preparation and enjoyment, with an optional improvement comment.
- Once waitlist collection is enabled, offer optional email signup for future CCAR-F domains. Suggested placements are beside the domain list, on quiz results, and at challenge debriefs. Select a durable destination accessible to the creator.

## Observations from current content

- The Domain 3 JSON currently contains 30 questions across six task statements (3.1–3.6), with 4–6 questions per task statement.
- Questions already carry task, scenario, difficulty, and concept metadata, which could support grouping and progression. These are available inputs, not an agreed progression design.

## Open questions for later iterations

- What services and data handling will support low-cost analytics, feedback collection, and optional waitlist signups?
- What measurable outcomes would justify expanding beyond the proof of concept?
