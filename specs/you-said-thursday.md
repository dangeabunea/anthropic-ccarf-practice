# You said Thursday

This fictional Harbor Mobile Helpbox incident is an untimed Domain 5 challenge with an estimated play time of seven minutes. Part 1 assesses preserving conversation context under task statement 5.1. Part 2 assesses routing and ambiguity resolution under task statement 5.2. The objectives appear on PDF pages 20–21 of the [November 2026 exam guide](../v1.1-nov2026/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf#page=20). The case uses the shared [challenge inbox](unified-challenge-inbox.md) and [v3 authoring contract](challenge-authoring-schema.md). The [product requirements](../game/Requirements.md) govern release-tier selection.

```text
you-said-thursday  schemaVersion=3  domainId=5  objectiveIds=[5.1, 5.2]
├─ senderId=owen, characterIds=[owen, leo], briefing, dialogue
├─ resources.files[routing-instructions] → routing.md
├─ start → incident
└─ steps[]
   ├─ incident  evidence
   │  ├─ ticket SUP-205, Description, attachments[0] transcript, activity[0] Leo’s findings
   │  └─ options[inspect-reset].next → preserve-facts
   ├─ preserve-facts  decision
   │  ├─ heading, Keep exact facts after compaction
   │  ├─ context, excerpts[0] document comparing history, excerpts[1] prose note of omitted facts
   │  ├─ prompt, hint
   │  ├─ options[full-history|stronger-summary].retry → preserve-facts
   │  └─ options[case-facts].next → review-context-fix
   ├─ review-context-fix  evidence
   │  ├─ entryFeedback=none, heading explains what the fix changed
   │  ├─ excerpt with the first SDK request and case records
   │  ├─ excerpts[1] collapsible code excerpt with prompt builder
   │  └─ sections[3] choices.options[run-context-replay].next → context-replay-result
   ├─ context-replay-result  evidence
   │  ├─ sections[0] heading names the recovered amount and date
   │  ├─ sections[1] excerpt (document), replay log with Casey’s reply and value checks
   │  └─ sections[2] choices.options[continue-to-routing].next → route-support
   ├─ route-support  decision
   │  ├─ heading, Choose when to hand off or verify an account
   │  ├─ sections[1] dialogue, Leo introduces routing QA
   │  ├─ sections[2] excerpt (document), current rules
   │  ├─ sections[3–6] qa-case, conditions and expected and actual actions
   │  ├─ prompt, hint
   │  ├─ options[sentiment|complexity].retry → route-support
   │  └─ options[explicit-criteria].next → replay
   ├─ replay  evidence
   │  ├─ prompt, excerpts[0] document, fileId → routing-instructions
   │  └─ options[run-replay].reveal gives routing results; .next → resolved
   └─ resolved  resolution
      ├─ outcome, excerpt of Jamie’s replay, excerpt of the four independent routing checks, debrief
      ├─ excerpt of exact facts outside the summary, mistake review
      └─ references[] official Agent SDK and context documentation
```

| Learner action | Acceptance criteria |
| --- | --- |
| Open the Domain 5 challenge | Owen’s briefing opens SUP-205 for Harbor Mobile Helpbox. Jamie asks for a refund for an unused pass. The transcript shows Casey asking Jamie for the amount again after compaction and changing the promised update date. Each Casey line of dialogue has the robot icon. |
| Make the context decision | Older history shows the **$43.20** charge, **RF-731** and its status, and the **Thursday, March 14** promise. In this QA replay, Helpbox requests compaction at an estimated **100,000 input tokens**. Turns 24–26 match the transcript word for word. An information note lists the omitted facts. Each mistake explains the consequence and retries the decision. |
| Review and verify the context fix | After the correct answer, the heading states that Helpbox restores the refund details. The preview shows the rebuilt system prompt, the retained history, and Jamie’s original follow-up. The sample loads records by case ID and resumes the same SDK session. **Run the context replay** opens a result headed by what Casey recovered. The open log shows Casey’s reply and compares the amount and promised date with the original values. **Continue** opens the routing decision. |
| Make the routing decision | A section heading introduces the routing decision. Leo shows the observed and expected next action for four independent customer chats. The cases cover a delayed explicit transfer, an unnecessary transfer for a routine SIM swap, an unsupported competitor offer, and a same-name account mix-up. Harbor Mobile’s pricing policy is explained in the competitor case. Each mistake shows the consequence and retries the decision. |
| Review and verify routing | The correct answer opens a Markdown file preview of the updated instructions. **Run the routing replay** shows the four expected actions and a debrief from both repairs. Reopening the case in Archive shows the replay and mistakes. Both replays are authored fixtures. |
