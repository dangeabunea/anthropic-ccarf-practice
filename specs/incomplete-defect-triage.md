# Incomplete defect triage

In this Domain 1 challenge, Ravi uses automated triage to help the team decide which defects to fix first. The learner repairs the agent so it fetches DEF-101 and DEF-104, saves their severity based on the reported impact, and reports the saved updates. The case applies [CCAR-F task 1.1](../v1.1-nov2026/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf#page=5).

| Stage | Observable acceptance criteria |
| --- | --- |
| T1 · Briefing and reproduction | Ravi explains why the team uses saved severity. The opening scene shows the actual triage request, highlights both tool names, and defines a completed run. |
| T2 · Why did the agent stop? | Running the agent shows both tickets still Untriaged and the message it returned. The early-return excerpt uses syntax highlighting. Each answer has a collapsed JavaScript preview the learner can open before selecting an answer. The learner chooses when to close the agentic loop and can try a distractor that checks the response for completion words. |
| T3 · How does it process both updates? | Ravi flags the missing update. The rerun log shows two requested updates and only one result. The visible code shows the existing tool handler. Two collapsed JavaScript previews compare invoking exactly two calls with iterating over however many Claude requests. The correct choice uses `tool_use_id` to match each result and sends all results in one user message. |
| T4 · Review the patch | The correct choice opens a plain-text confirmation, the tool-handling excerpt, and an initially collapsed full code excerpt. Expanding it gives more room to read the JavaScript while keeping it scrollable. The full code explains its ten-call limit and logs each stop reason and collected result. |
| T5 · Rerun and debrief | Run triage again shows both tickets saved as High. Ravi confirms the tracker matches the summary. The debrief explains how each result’s `tool_use_id` refers to the original call, followed by the loop diagram. Archive preserves the results, diagram and mistakes. |

The browser uses JavaScript excerpts and simulated runs. Two decisions take the learner from the initial failure through completion. The untimed attempt follows the [shared inbox](unified-challenge-inbox.md) and [v3 authoring contract](challenge-authoring-schema.md).

[Implementation plan](../plans/incomplete-defect-triage.md)
