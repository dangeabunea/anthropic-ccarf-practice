# Challenge authoring contract

Use `format: "document"` for a readable attachment with preserved spacing and wrapping on long lines. It opens expanded unless `collapsible: true` starts it closed. Use `format: "prose"` for an explanatory note with inline identifiers. Evidence dialogue introduces the excerpts.

[Works on my machine](../site/content/scenarios/works-on-my-machine.json) is the first published [v2 scenario](../site/content/schemas/challenge-v2.schema.json). Copy its structure for new terminal investigations. The [manifest](../site/content/prototype.json) selects cases for publication.

## Authoring a v2 case

1. Set `schemaVersion` to `2` and associate the JSON file with the v2 schema using `$schema`. Supply the briefing, cast, objectives, stable scenario ID and entry step ID.
2. Author the route once in `steps`. Prose evidence, decisions and resolutions retain their v1 fields. A terminal evidence step owns its title, prompt, next decision and `resources` containing a root and ordered sessions.
3. Give each session a character ID and an ordered list of loaded files. Each binding has a display `scope` and either a shared `fileId` or inline `path` and `text`. Files can include an optional `language`. Two sessions can load different personal files at the same path.
4. Define shared files once under `resources.files`, keyed by stable ID. An optional `resources.commit` on a resolution references the original file and supplies the added instruction and explanation. The archive displays the commit from the resolution the learner reached.

The [publisher](../site/scripts/publish.mjs) validates selected v2 scenarios against the schema, resolves file references, and checks owners, transitions, retries and reachability. An excerpt can use `intro` for a paragraph immediately before its block. V2 resolution excerpts appear after the result. Set `afterDebrief: true` to show a resolution excerpt after the debrief text, including in Archive. The [terminal design snapshot](../game/design-snapshots/challenge-terminal.html) preserves the standalone study and its additional scenes.

A decision with authored `context` shows that text under its question, including on retry. A successful decision advances directly to a following decision with context. A prose evidence step may include a `dialogue` array using the same character IDs and lines as the briefing. An evidence option can omit `reveal` to open its destination immediately. A decision can supply `fields` and `requiredFields` to assess an unordered checkbox selection. Every required field must occur in the offered fields. Provide one correct and one recovery outcome.

A successful decision can open a prose evidence step, for example to review a selected patch. The player labels the accepted answer **Correct**. The next step’s `context` can supply the explanation under its heading in place of the previous choice’s consequence. An evidence option that leads to a resolution must supply a `reveal` for the result shown in the debrief. In v2, an excerpt can use a `fileId` from `resources.files` in place of inline `text`. Use the same file ID when the patch review and debrief show the same code.

## Code in choices and excerpts

A prose evidence step can include a `ticket` object from the [scene catalog](../site/content/scene-catalog.json). Supply `key`, `title`, `status` and `reporter`. Use `priority` for triage metadata and `description` for the reporter’s account. The ordered `activity` list supplies the comments below the description, each with an `author` and `text`. See the [shopping assistant case](../site/content/scenarios/nine-days-for-in-stock.json) for an example.

An optional nonempty `ticket.attachments` array places files between Description and Comments. Each entry uses the excerpt fields. Use the filename in `label`, reference a shared `fileId` or provide inline `text`, and set `collapsible: true` to let learners open the file in place. The [invoice case](../site/content/scenarios/the-date-nobody-printed.json) reuses the attached text in each test run.

For graded decisions, put the setup in `context`, supporting material in `excerpts`, and the question the learner must answer in `prompt`. A v2 decision can supply a `title` for a heading above the setup and evidence. The player places the question immediately above the answer controls. On entry and retry, focus starts at the title if supplied, then falls back to the evidence or question. For a code change, show the proposed edit as a snippet. To have the learner run an accepted fix, use an evidence step that confirms the answer and an action that opens the run results.

When a v2 decision needs dialogue among its excerpts, use `sections` in place of `excerpts`. The player shows sections in array order between the context and question. A dialogue section uses the same cast IDs and line format as briefing dialogue. The player supplies the speaker’s name and portrait from the shared registry. An excerpt section uses the same excerpt fields, including `fileId` for a shared file.

```json
{
  "sections": [
    { "type": "dialogue", "lines": [{ "characterId": "leo", "text": "Can you check the agent prompt?" }] },
    { "type": "excerpt", "excerpt": { "label": "Agent prompt", "fileId": "inventory-prompt" } }
  ]
}
```

Use backticks in a choice’s `label` for a short identifier such as `stop_reason`. For a multiline example, add `snippet` to an option in a v2 decision with answer buttons. The snippet shows inline by default. Set `collapsible` to `true` inside the snippet to give learners a **Code** disclosure they can open before choosing an answer. Use a label that makes sense even when the code is closed.

```json
{
  "id": "finish-on-end-turn",
  "label": "Use `stop_reason` to decide when to return the answer.",
  "snippet": {
    "text": "if (response.stop_reason === \"end_turn\") {\n  return response.content;\n}",
    "collapsible": true
  },
  "correct": true,
  "consequence": "The app returns the answer when Claude ends its turn.",
  "next": "review-patch"
}
```

Use `excerpts` on an evidence, decision, or resolution step to show code separately from an answer. Give the excerpt a `label`, mark it with `format: "code"` and provide inline `text` or a shared `fileId`. Set `collapsible: true` for a scrollable disclosure.

```json
{
  "label": "Show full code",
  "fileId": "corrected-triage",
  "format": "code",
  "collapsible": true
}
```

The publisher applies Highlight.js to code excerpts, choice snippets, diffs and review code. A snippet already denotes code and needs only `text` or `fileId`. Shared files with a recognized language or extension also get highlighting automatically. For an ambiguous example, override detection with the excerpt’s `format`, snippet’s `language` or diff’s `diffLanguage`. Supported overrides are `javascript`, `typescript`, `json`, `yaml`, `bash` and `python`. Use `format: "diff"` for line changes and `format: "prose"` for prose with inline identifiers. Leave ordinary logs and document text unformatted. [Invoice example](../site/content/scenarios/the-date-nobody-printed.json)

## Compatibility and future scenes

All scenarios selected by the [publication manifest](../site/content/prototype.json) use v2. The [v1 schema](../site/content/schemas/challenge-v1.schema.json) still supplies shared definitions. The older step-map drafts need conversion before publication.

The [scene catalog](../site/content/scene-catalog.json) also describes preview interactions. Add a schema variant and a live renderer when a case needs a new interaction such as a directory listing or an interactive dialogue. Keep dialogue lines and directory entries local to their consuming scenes, and reference shared files by ID.

### Upcoming scene needs

- **File editing.** A file should carry its path, source text and an optional language hint so the same resource can open in a terminal, a read-only viewer or an editor. Plan for syntax highlighting in Java, TypeScript, Markdown and YAML. For Markdown, the editable content is the Markdown source itself. Keep the authored file as the starting point and any learner edits in the current attempt so a replay can start fresh.
- **CI pipeline inspection.** A learner should be able to open a pipeline run, identify its jobs and inspect an individual job's status and log. Allow the pipeline scene to own its run and job data and to reference a log when another scene needs the same output. The existing single-command CI excerpt remains useful for a case that needs only one result.

These are design inputs for future scenes. Define the editing interactions, grading rules and detailed pipeline fields with the first challenge that uses each.

The first design decision for that migration is whether each new scene fits an existing progression rule (inspect, choose, resolve) or needs a new engine action. A different visual presentation can often reuse the rule. Defer conditional transitions, scoring expressions and a general workflow language until a specified case needs them.
