# Practice in Domains 1, 2, 4, and 5

Publish the supplied sets in the local site as an expansion of the [Domain 3 demo](domain3-prototype-slice.md), in line with the five-domain coverage in the [requirements](../game/Requirements.md). The Domain 3 pilot and its manifest remain separate milestones.

- Each domain starts a quiz containing its published questions in bank order. The [v1.1 refresh](exam-guide-v1-1.md) expands the original 12-per-domain sets. Keep the existing answer, feedback, results, and retake behavior. Preserve the legacy Domain 3 practice URL.
- The home page shows the total from the published banks. The domain and practice pages show counts from their own sets.
- The active question panel fills the shared page width and aligns with the practice heading. On narrow screens it keeps the page gutters, and the question and answers wrap within the panel.
- Use the task ID prefix to assign domains. Validate question, objective, scenario, and answer references. Preserve question IDs and scope attempts to one domain.
- Show the sources supplied with the additional questions in their explanations. The source bank includes scenario names and descriptions and objective titles. Domain 3 continues to supply its objective documentation links.
- Keep the existing challenge and inbox availability. The expanded sets use fixed runs because some objectives have one supplied question. Randomized runs are tracked in the [pilot practice spec](pilot-practice.md).

See the [implementation plan](../plans/multi-domain-practice.md).

Across all five domains, each URL on a Docs line is a separate underlined link in feedback and answer review. Links wrap on narrow screens and open in a new tab so learners keep their place.

Group question and objective links under one Docs heading with the retro notebook icon. Show one list item per distinct URL after either answer outcome and in review. Omit the section when there are no links. Keep exam guide citations separate.

After either answer outcome and in review, show each authored exam tip once in a lightbulb section with a visible Exam tip label. Keep inline code formatting and put sources outside the section. Hide tips until submission.
