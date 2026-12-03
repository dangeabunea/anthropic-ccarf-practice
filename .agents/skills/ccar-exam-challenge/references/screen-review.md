# Review a challenge through its JSON

Start with the proposed instance, using the vocabulary of its schema. Follow references into inherited definitions. Show only the variants the story needs. A reviewer should be able to point at an array item, move it, change its type, or redirect an option without reading a draft JSON file.

## Worked diagram

This abridges the published [Nine days for an in-stock item](../../../../site/content/scenarios/nine-days-for-in-stock.json). Values summarize copy. Indentation means containment, brackets identify array positions or IDs, and arrows follow references. These are diagram conventions. Preserve the actual arrays in JSON.

```text
nine-days-for-in-stock   schemaVersion=2   domainId=2   objectiveIds=["2.1"]
├─ senderId=mara   characterIds=[mara, leo]
├─ briefing   Mara reports a delayed order
├─ resources.files.inventory-registrations   path=tools.ts   language=javascript
├─ start → incident
└─ steps[]
   ├─ incident   type=evidence
   │  ├─ ticket   SUP-204   title, status, reporter, priority
   │  │  ├─ description   order incident
   │  │  └─ activity[0]   author=Leo, text=investigation
   │  ├─ prompt   What did the assistant check?
   │  └─ options[inspect].next → repair-tools
   ├─ repair-tools   type=decision
   │  ├─ context
   │  ├─ excerpts[0]   intro, label, format=javascript, text=original tools
   │  ├─ prompt, hint
   │  └─ options[]   each has label, snippet {language=javascript, collapsible=true, text}, consequence
   │     ├─ examples   correct=false   mistakeDebrief   retry → repair-tools
   │     └─ rename     correct=true    next → qa-handoff
   ├─ qa-handoff   type=evidence
   │  ├─ context   accepted change
   │  ├─ excerpts[0]   format=javascript   fileId → inventory-registrations
   │  ├─ prompt
   │  └─ options[ship-to-qa].next → repair-prompt
   ├─ repair-prompt   type=decision
   │  ├─ context   QA results
   │  ├─ sections[]   in reading order
   │  │  ├─ [0] type=excerpt
   │  │  │  └─ excerpt   format=javascript, collapsible=true, fileId → inventory-registrations
   │  │  ├─ [1] type=dialogue
   │  │  │  └─ lines[0]   characterId=leo, text=QA finding
   │  │  └─ [2] type=excerpt
   │  │     └─ excerpt   label, text=current routing prompt, format omitted
   │  ├─ prompt, hint
   │  └─ options[]   each has label and consequence
   │     ├─ intent          correct=true    next → resolved
   │     ├─ always          correct=false   mistakeDebrief   retry → repair-prompt
   │     └─ more-examples   correct=false   mistakeDebrief   retry → repair-prompt
   └─ resolved   type=resolution
      ├─ excerpts[0]   format=prose   replacement prompt
      ├─ excerpts[1]   format omitted   evaluation results
      ├─ debrief
      ├─ excerpts[2]   format=prose   afterDebrief=true   customer-only variant
      └─ references[]   label, url
```

Preserve literal values when mapping existing content. For new code excerpts follow project guidance and use `format: "code"`. A language, a section type and an excerpt format answer different questions.

## Mapping rules

- Show root briefing and dialogue separately from steps. Identify shared objects once and connect every consumer. Distinguish inline `text` from `fileId`. Mark proposed IDs and unresolved bindings.
- Use the exact container. A ticket's Comments come from `ticket.activity[]`. A decision with interleaved speech uses `sections[].type` and the matching `lines[]` or `excerpt` payload. Plain `excerpts[]` items have no section wrapper. Choose the applicable alternative. Never manufacture a universal `sections` array.
- For terminal evidence show `type=evidence`, `sceneId=terminal`, `resources.root`, each `resources.sessions[].characterId`, ordered `files[]` bindings with scope and source, and step-level `next`. Keep session ownership visible even for identical paths.
- Expand the actual interaction, including selection fields and required sets when applicable. Show reveals, snippets, hints, consequences, mistake feedback and retry destinations where authored. Annotate when learners see them. Identify player-only feedback, navigation and Archive views separately. Include every ending and its result sources.
- Use the renderer for reading order and the schema for containment. Mark omissions, defaults and unknowns distinctly. Keep review annotations outside scenario JSON. For large cases split by step ID with a connected route overview and complete detail trees.

## Interview against the diagram

First propose the mapping. Attach a numbered question to each consequential uncertainty. For example, if the notes only say “Leo explains the QA result,” mark `repair-prompt.sections[1]` as proposed and ask whether learners act on Leo's message. Recommend inline `type=dialogue` if they simply read it. If they must choose what to inspect, show the proposed evidence step and which `next` would change.

Apply answers directly to the tree. Check array order, allowed combinations, required payloads, reference targets and all exits against the active contract. Walk the route as a learner. In this example the accepted registrations must be available at QA handoff and identical on the next screen. The replacement prompt belongs after the learner chooses a fix.
