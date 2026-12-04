# The AI agent that created more work

Sales asks Owen to help a customer whose clerks spent 24 hours retyping rejected invoices and checking accepted ones. The briefing explains both problems and asks the learner to reduce manual entry and flag missing information before payment.

## Acceptance criteria

- Owen’s Domain 4 briefing opens a support ticket with the clerks’ recorded hours and a wrong payment record. The learner can expand the original invoice in Attachments between Description and Comments.
- Before running the invoice, the learner sees the prompt, both highlighted JSON tool definitions and the tool selection setting. Claude reports missing fields in a statement. Show the updated tool definitions with strict mode and the nested input schemas. Each fix appears before the learner runs the invoice again. The strict schema shows required fields before the third run reveals invented values.
- Every test run uses QR-1187. Each decision shows the original supplier text above Claude’s response. The last decision displays the current schema, including the required keys and their types, before asking for a fix.
- The inbox accepts invoices and credit notes. Show each tool’s input and result. Explain that `auto` lets Claude skip tools. In the case’s supported model and settings, the learner requires a call while preserving the choice of tool.
- Explain how our importer passes billing emails and attachment text to Claude and saves records in the database. In run 2, distinguish the block type from its input before showing the tool error. After the final replay, explain why a plausible string needs a source check and how to keep a lookup separate from printed fields.
- The first two logs and debrief identify who produced each plain-language message. The strict answer preview shows the same highlighted schema used on the next run. The third run names the fabricated fields and retains the requirement for explicit keys in the question context.
- A replay illustrates why a tool input containing one free-text string can still break a second JSON parser. The learner replaces the string wrapper with strict, type-specific field schemas and consumes the selected tool’s completed input.
- The learner compares the supplier text with the populated due date and PO. The customer requires explicit keys. Required nullable fields preserve absence, and the extractor copies printed payment terms. Show the revised prompt before running the final replay.
- Replaying the corrected invoice shows a null printed date, a separately calculated November 4 date and a hold pending the purchasing team’s PO. Each incorrect choice offers a consequence, a hint and a retry.

All three decisions assess task 4.3 on pages 17–18 of the [November 2026 exam guide](../v1.1-nov2026/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf#page=17). Use the existing [v3 authoring contract](challenge-authoring-schema.md) and [shared inbox](unified-challenge-inbox.md). The case is part of the local prototype described in the [product requirements](../game/Requirements.md).
