# anthropic-ccarf-practice
Unofficial practice questions to help you prepare for Anthropic’s Claude Certified Architect – Foundations (CCAR-F) exam. The site follows [exam guide v1.1, effective November 2026](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946250/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf).

## Domain 3 pilot

The [POC delivery checklist](plans/poc-delivery.md) orders the tasks from the local demo through the online Domain 3 pilot.

**Claude Exam Practice** is the working name. The [local demo](specs/domain3-prototype-slice.md) implements the Domain 3 learning loop. The [requirements](game/Requirements.md) and [confirmed interview decisions](game/requirements-interview.md) define the larger pilot.

The product will offer free Practice Questions across all five domains and three manually authored free challenges across the site. Some domains will have questions only. Hero’s Expansion Pack is planned for a later release and will include Additional Challenges, the full Exam Simulator, and the User Prep Report for a one-time payment of €14.99. A condensed exam cheat sheet will cover tips and common traps. Its access tier is still open.

The Domain 3 pilot offers untimed **Practice Questions** and **Challenges**, with a fresh random draw of two questions per objective from the full bank on each practice run. Inbox and Archive progress last only while the page is open. Exam Simulator is unavailable at launch.

The local site publishes [fixed v1.1 practice sets](specs/exam-guide-v1-1.md) for all five domains. The [prototype manifest](site/content/prototype.json) selects the Domain 3 questions and six local challenges. Open any domain from Inside the exam or the exam overview. Practice gives immediate explanations, a score by objective, and a fresh retake. The [shared challenge inbox](specs/unified-challenge-inbox.md) includes Leo’s instruction-scope case, [Elena’s CI review](specs/buried-review.md), Ravi’s [Incomplete defect triage](specs/incomplete-defect-triage.md) in Domain 1, [Nine days for an in-stock item](specs/nine-days-for-in-stock.md) in Domain 2, [The AI agent that created more work](specs/the-date-nobody-printed.md) in Domain 4, and [You said Thursday](specs/you-said-thursday.md) in Domain 5. Open a message, investigate, try a fix, and revisit the resolved case in Archive. Home opens the inbox with all cases. Domain pages preselect their domain in the mailbox filter. Leaving an unfinished activity discards the attempt. Reloading clears the visit.

## Local setup

[Saved practice results](specs/practice-results.md) survive reloads on the same browser origin. The last confirmed answer replaces the previous result for that guide and domain. Unfinished attempts and challenge progress still reset on reload.

The local preview footer includes **Reset saved practice results**. It clears all guides after confirmation. Set `PRACTICE_RESULTS_RESET=0` before starting the preview to hide it. Static builds omit the control.

Run from the repository root with Node.js 22.13 or later.

```sh
npm --prefix site ci
npm --prefix site start
npm --prefix site test
```

Open [the local site](http://127.0.0.1:4173). To prepare a static copy, run `npm --prefix site run build` and serve `site/dist/` over HTTP. Run the build again after source or content edits. `site/dist/` is generated output.

Both `npm --prefix site test` and `npm --prefix site run build` run [lint checks](specs/site-lint.md) first. Use `npm --prefix site run lint` to check TypeScript, JavaScript, and CSS on their own.

- Rename the site in [site/src/site.ts](site/src/site.ts). The browser title and wordmark use that value.
- The [prototype content contract](specs/domain3-prototype-slice.md#d04-prototype-content-contract) describes how to publish an incident and how the build validates its references and recovery paths.
- The [challenge authoring contract](specs/challenge-authoring-schema.md) describes the live workflow, links to the versioned JSON Schemas and identifies reusable scenes for new scenarios.
- Edit the inbox order in the [publication manifest](site/content/prototype.json) or edit individual incidents in [site/content/scenarios](site/content/scenarios). Open an incident directly using `#challenges/<scenario-id>`.
- Edit questions in the November [Domain 3 bank](v1.1-nov2026/practice-questions/domain3-questions.json) or the [bank for Domains 1, 2, 4, and 5](v1.1-nov2026/practice-questions/ccarf-questions-d1-d2-d4-d5.json). Preserve stable question IDs.
- The July [supplied set](v1.0-july2026/practice-questions/ccarf-questions-all-domains.json) and [published snapshot](v1.0-july2026/practice-questions/ccarf-questions-published.json) record the original 60-question set. The snapshot uses the site’s IDs, which are scoped to each domain.

## Project references

- [Saved design reference](game/design-reference.md) records the Workbench starting point and links to the editable mock and dated snapshot.
- [Project guidance](AGENTS.md) describes the feature and verification workflow.
- [Study modes and JSON proposal](game/study-modes-and-content.md) distinguishes proposed authoring formats from approved behavior.
- [Rose Studio visual guide](game/visual-design.md) defines the visual direction. The demo uses the [approved character portraits](site/assets/characters/README.md) for Leo, Mara, Elena, Owen and Ravi.
- [Historical naming research](game/archive/game-title-research.md) is archived background, not active guidance.
