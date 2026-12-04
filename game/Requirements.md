# Product requirements

This overview summarizes the agreed direction. The [requirements interview](requirements-interview.md) records dated decisions and open questions. Research recommendations and authoring examples are proposals unless explicitly agreed.

- Test student knowledge and help them prepare for Anthropic CCAR-F exam in a gamified, fun way
- Target CCAR-F v1.1, effective November 2026, using the [bundled guide](../v1.1-nov2026/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf). Keep content adaptable to future editions.
- Launch with exam-style Practice Questions as the primary assessment and realistic Challenges for applied learning. Memory cards remain an unapproved idea; separate concept exercises such as yes/no and matching are deferred.
- Should be able to explain students why an answer is right or wrong and point to correct official documentation
- Questions, answers, and learning material are external JSON files, separate from game code.
- Game should be fun, inspired in style by `The Phoenix Project` but without mentioning it.
- Game characters should be a memorable team solving realistic engineering problems and learning how to use AI in their work.
- Use the [Rose Studio visual direction](visual-design.md) for the retro-modern
  theme across the site. Use fine pixel art for characters, with a retro/modern game feel.
- Help students learn through varied, purposeful practice. Consult the [learning research](game-learning-research.md); its proposed applications are not automatically release requirements.
- The first release covers Domain 3 only. Refine it before proceeding with the other domains.
- Include a **Leave feedback** button at launch; its placement, destination, and submission flow remain to be agreed. Defer completion metrics and waitlist signups until there is visitor interest.

The Domain 3 page offers Practice Questions and Challenges. On each practice run, randomly draw two distinct questions per objective from the domain's full bank and shuffle the combined set. The objective count determines the quiz length. Learners can start either activity independently. Interrupted activities start over. Inbox and Archive progress live in memory for the current page visit. Timers are reserved for exam simulation. The full timed practice exam will follow after the other domains have coverage. The [requirements interview](requirements-interview.md) records the release decisions. The [study modes and JSON authoring design](study-modes-and-content.md) describes the proposed Domain 3 pilot and an editable campaign and scenario.

CCAR-F is the only exam offered at launch. Other exams may be added later. All five domains open from the home page and overview. Home opens one [challenge inbox](../specs/unified-challenge-inbox.md) for all published cases. Domain pages open it with their domain selected. The domain filter applies to Inbox and Archive. Resolving the full published set shows **Inbox cleared**. Only offer practice where questions are published. Defer **Quizzes**, the separate concept-exercise activity (for example, yes/no or matching), until a later release. Practice Questions and Challenges remain the only Domain 3 activity entries.

## Study materials and access

Save the latest completed [practice results](../specs/practice-results.md) for each guide and domain in browser local storage. An interrupted retake leaves the saved result intact.

- **Free practice questions.** Host practice questions for all five CCAR-F domains. Start with Domain 3 and expand coverage as the other banks are published.
- **Challenges.** Manually author three free challenges across the entire site. Associate each with its relevant domain. Some domains will offer questions only. Learners can use the free questions and scenarios without an email address or account.
- **Paid study tools.** Defer the Hero’s Expansion Pack to a later release. The planned one-time purchase of €14.99 will unlock the full timed Exam Simulator, User Prep Report, and Additional Challenges. Individual practice runs still include their results and explanations.
- **Exam cheat sheet.** Provide a short, scannable reminder for final review. Focus on tips, tricks, common traps, and details learners should watch for when answering exam questions.

The cheat sheet’s access tier, the choice and domain placement of the three free challenges, and the rollout of paid access remain open.

## Technical:

- Use TypeScript, HTML, and CSS, with Node.js 22.13 or later for local tooling.
- Use static hosting for the first iteration's site and JSON content. Run gameplay in the browser and defer server-side storage.
- Use open-source libraries with licenses suitable for commercial use where appropriate.
- Use TDD when developing
- Use tools such as linters, code inspectors and test coverage to ensure code quality remains optimal
- Write code clean, using DDD, Clean Code and best TS practices. 

## Links:

https://anthropic-partners.skilljar.com/claude-certified-architect-foundations-certification?next=%2Fclaude-certified-architect-foundations-certification%2F486716
