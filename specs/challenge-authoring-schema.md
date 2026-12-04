# Challenge authoring contract

Use the [v3 scenario schema](../site/content/schemas/challenge-v3.schema.json) and set `schemaVersion` to `3`. Associate your file with the schema using `$schema`. Supply the stable scenario and cast IDs, objectives, sender, briefing sections, and `start` step ID. The [publication manifest](../site/content/prototype.json) selects the live scenarios.

## Scenes and workflow

The player renders `briefing.sections` and each step’s `sections` in array order. A briefing starts with a `text` section whose text also supplies the inbox preview. Start a decision with a short `heading` that names the task and place the question just before its controls. The player focuses feedback when present, then the title, evidence, or question as appropriate.

- **Evidence** ends in `choices`. Each option has an ID, label, and `next`. Use `reveal` for a finding the learner reads before continuing, for a result shown on the same step, or for the consequence shown when the destination is a resolution.
- **Decision** ends with `question` followed by `choices` or `field-selection`. Write the step’s `hint` as a short question that points to available evidence. A requested hint appears before the question when the learner retries. An accepted option uses `correct: true`, `consequence`, and `next`. A rejected option uses `correct: false`, `consequence`, `retry` (the current step ID), and `mistakeDebrief`. A `field-selection` section owns `fields`, `requiredFields`, and one outcome for each correctness value. Learner selections are unordered.
- **Terminal** uses a `terminal` section for its title, prompt, root, and ordered sessions. The step’s `next` names the decision that opens when inspection finishes. Each loaded file has a display `scope` and either a `fileId` or inline `path` and `text`. The first session opens initially.
- **Resolution** contains an `outcome`, a `mistake-review`, and `references`. Put the primary proof first among the authored evidence sections, then a `text` section headed `Debrief` followed by any supporting explanation. The shared [resolution renderer](challenge-resolution.md) places the outcome, evidence, explanation, choices, and references in the same order during completion and in Archive. See [Works on my machine](../site/content/scenarios/works-on-my-machine.json) for a shared file referenced in both the terminal and commit preview.

Set `entryFeedback` on an evidence or decision step to control how it opens after an accepted graded answer. `authored` opens the step immediately with the Correct heading and uses its authored content for the explanation. `inline` opens the step immediately with the incoming consequence above it. `continue` shows the feedback first and opens the destination when the learner selects **Continue**. `none` opens the step immediately with its authored sections. Use the heading and text to explain what the accepted answer changed. The defaults are `inline` for evidence and `continue` for decisions.

## Worked scene

```json
{
  "id": "review-routing",
  "type": "decision",
  "entryFeedback": "authored",
  "hint": "Consider what should happen when a customer asks for a person.",
  "sections": [
    { "type": "heading", "text": "Review the handoff" },
    {
      "type": "qa-case",
      "when": "A customer asks to speak to a person.",
      "expected": "Start the transfer in the next reply.",
      "actual": "The assistant does another lookup before starting the transfer."
    },
    { "type": "question", "text": "What change should we make?" },
    {
      "type": "choices",
      "options": [
        {
          "id": "transfer-first",
          "label": "Start the transfer immediately.",
          "correct": true,
          "consequence": "The customer reaches support without another lookup.",
          "next": "resolved"
        },
        {
          "id": "look-up-first",
          "label": "Look up the account before transferring.",
          "correct": false,
          "consequence": "The extra lookup delays the transfer.",
          "retry": "review-routing",
          "mistakeDebrief": "An explicit request to speak to a person takes priority."
        }
      ]
    }
  ]
}
```

Use multiple `qa-case` sections to compare behaviors. `when` and `expected` are required. `heading` and `actual` are optional. The shared renderer supplies the bold labels. See the [four routing examples in You said Thursday](../site/content/scenarios/you-said-thursday.json).

## Evidence and shared files

- Use `dialogue` with `lines` carrying character IDs and text. Use `support-ticket` with a `ticket` carrying issue key, title, status, reporter, optional priority and description, and attributed `activity` for comments. Attachments use the same excerpt fields as an ordinary `excerpt` section. See the [inventory ticket](../site/content/scenarios/nine-days-for-in-stock.json) and [invoice attachments](../site/content/scenarios/the-date-nobody-printed.json).
- An `excerpt` section wraps an `excerpt` object containing a label and either inline `text` or a shared `fileId` from `resources.files`. Use `intro` for a paragraph before the block. Use `format: "document"` for preserved spacing, `"prose"` for an explanatory note with inline identifiers, `"code"` for syntax highlighting, and `"diff"` for line changes. Plain logs can omit the format. `collapsible: true` starts the excerpt closed.
- Add a `snippet` to a choice to show a proposed code edit. It uses inline `text` or a shared `fileId`. Set `collapsible: true` to provide a **Code** disclosure. Use a choice label that makes sense with the code closed. The publisher detects snippet and excerpt languages. Use a language override for ambiguous content.
- A `pull-request-review` section wraps a `review` object. A `commit-preview` wraps a `commit` with `fileId`, `addedLine`, and `explanation`. See the [PR review](../site/content/scenarios/buried-in-the-build-log.json) and [terminal case](../site/content/scenarios/works-on-my-machine.json).

The [rendering architecture](challenge-scene-rendering.md) describes how to add a section type. The publisher retains [v2 support](../site/content/schemas/challenge-v2.schema.json) for older scenarios and the [v1 shared definitions](../site/content/schemas/challenge-v1.schema.json). The [standalone terminal preview](../game/design-snapshots/challenge-terminal.html) documents additional design interactions.
