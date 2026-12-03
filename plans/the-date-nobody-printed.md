# Implement The AI agent that created more work

Keep the existing case ID, inbox entry and Owen’s PM portrait. Use the v2 support ticket, decisions with optional code previews, evidence actions and resolution. [Case specification](../specs/the-date-nobody-printed.md)

| Stage | Learner action and evidence | Transition |
| --- | --- | --- |
| Briefing and support ticket | Open the invoice attachment and compare it with the customer’s payment record. | Inspect the current setup. |
| Setup | Follow Owen and Leo’s conversation, then inspect the prompt and tool definitions. | Run the attached invoice for the first time. |
| Tool choice · 4.3 | Compare the prompt and both tool definitions with Claude’s report of missing details. Choose a policy that requires a call and lets Claude select the tool. | Retry or replay QR-1187. |
| JSON schema · 4.3 | Follow the invoice call into the importer and match the error result to the call. Select a strict schema with typed fields and consume its input. | Retry or compare Quay’s extracted values with the source. |
| Missing fields · 4.3 | Compare the accepted record with the original invoice. Inspect the string types and required keys before choosing how to represent missing values. | Retry or replay QR-1187 with the revised schema. |
| Resolution | Inspect the calculated payment date, null source fields and missing-PO queue entry. Verify the source-check explanation appears after the final replay. | Archive. |

Use the [shared highlighting contract](../specs/challenge-authoring-schema.md) for the invoice schema preview and all published code blocks. Verify shared snippet references, escaped source, highlighted JSON keys, workflow YAML, shell commands, review code and diff markers. Check the rendered logs distinguish Claude’s plain reply from the tool’s error.

Extend the shared ticket renderer with optional attachments using the existing excerpt contract. Resolve file references at publication. Test another ticket, a broken reference and the existing attachment-free layout. Share the strict schema between the patch and the next decision. Verify the prompt precedes the first run and the required fields precede the third. Run tests, build and exercise the route through retry and resolution.
