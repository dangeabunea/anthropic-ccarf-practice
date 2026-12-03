# Nine days for an in-stock item

The shopping assistant must answer both purchase and warehouse questions. This local prototype case uses the shared [inbox](unified-challenge-inbox.md) and [v2 scenes](challenge-authoring-schema.md). Both decisions assess task 2.1 on page 9 of the [July 2026 guide](../v1.0-july2026/exam-guide.pdf).

| Learner action | Evidence and acceptance criteria |
| --- | --- |
| Open the Domain 2 case and inspect the incident | Mara reports the nine-day wait. Leo supplies the 264 buyer and 36 staff questions. The learner opens the inventory registrations and compares engineer comments about intended use with the names and descriptions Claude receives. |
| Read the ticket | SUP-204 shows its title, Mara as reporter, High priority and Investigating status. Description contains the customer’s question, the assistant’s reply and the checkout team’s finding. In Comments below, Leo gives the baseline and briefly explains the three tools. |
| Choose the first repair | Compare two concrete prompt examples (a buyer and a warehouse worker) with distinguishing the similar descriptions. The interface change advances. Choosing examples explains the tradeoff and allows retry. |
| Ship the accepted patch | Each choice offers a code preview. The accepted choice confirms the answer and shows the updated registrations. Both descriptions specify inputs, outputs, when to call the tool and when to avoid it. The learner selects **Ship to QA and collect results** to reveal the 10% error rate. |
| Diagnose the remaining errors | On one decision page, show the revised definitions, Leo’s dialogue with his portrait and speaker name, then the current agent prompt. Leo reports 22 stock-word errors and eight warehouse mentions and asks the team to inspect the prompt below. Highlight the tool name in his message. The accepted choice replaces vague routing rules with explicit instructions for purchase questions and physical counts. |
| Inspect the rerun and archive | Show 93, 30 and 3 errors on the same 300 questions, the zero-sellable backorder offer, and the customer-only counterfactual. Highlight tool names in the replacement prompt and counterfactual. Results are authored case evidence. |

Release-tier selection remains governed by the [product requirements](../game/Requirements.md).
