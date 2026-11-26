# Challenge authoring contract v1

The [v1 JSON Schema](../site/content/schemas/challenge-v1.schema.json) describes one scenario file. Use [Elena's review](../site/content/scenarios/buried-in-the-build-log.json) for prose evidence, decisions and a review debrief. Use [Leo's case](../site/content/scenarios/works-on-my-machine.json) for terminal inspection. Both files point editors to the schema with a relative `$schema` property. The [manifest](../site/content/prototype.json) controls which scenarios ship.

## What authors can use today

| Part | Author supplies | Player behavior |
| --- | --- | --- |
| Briefing | Stable ID, domain and objective IDs, difficulty, duration, title, sender, cast, message and optional dialogue lines | The inbox resolves character references and opens the briefing. |
| Workflow | Entry step ID and an array of steps with unique IDs | The engine starts at evidence and follows authored transitions. Array position does not select the next step. |
| Prose evidence | Prompt, optional labeled excerpts and choices with a reveal and destination | A choice can stay on the step or lead to further evidence or a decision. |
| Terminal evidence | An evidence step with `sceneId` set to `terminal`, its next decision and a terminal workspace | Learners inspect sessions and files before choosing a fix. The live route uses the session-enabled workspace scene's title and prompt. |
| Decision | Choices, consequences, a hint and a destination for each successful choice. An incorrect choice supplies a retry and mistake debrief. | Correct choices advance to another decision or resolution. A wrong choice offers recovery on the same step. |
| Resolution | Debrief, official references and optional structured PR review | The engine archives the result. The live terminal case also displays the committed instruction file. |

The schema covers workspace files, scoped session excerpts, scene payloads, dialogue replies, commit data and review threads. The [scene catalog](../site/content/scene-catalog.json) includes scenes used in the standalone design study. A catalog entry alone does not make a scene playable as a top-level workflow step. See the [terminal contract](challenge-terminal.md) for that distinction.

## Compatibility and verification

- Both published cases and the playable [Orbit Gardens draft](../site/content/scenarios/same-game-different-patch-notes.json) use v1. Two older drafts, `a-risky-refactor` and `rules-in-the-wrong-place`, use a step map and singular objective ID. Convert each when it enters production work. Keep existing scenario and step IDs through conversion.
- The versioned filename and optional editor association identify the authoring contract. Existing files can omit the association. Manifest version describes publication selection and is independent of the scenario format.
- The schema checks object shapes, known properties, scene variants and branch-specific fields. The [publisher](../site/scripts/publish.mjs) checks external IDs, scoped resources, transition targets, reachability, recovery and allowed reference origins. Playthrough tests establish what learners can actually see and do.
- Today, editors can read the schema and the build runs the existing publication and scene checks. The build does not yet execute the JSON Schema. The next enforcement change should compile this same schema once with a build-only validator, report the scenario filename and JSON path on failure, then run the relational checks. Exercise both published cases, the compatible draft and malformed fixtures in tests. Apply the build gate to manifest-selected cases so unpublished legacy drafts do not block a release.

## Recommended design for the next reusable interaction

| Current friction | Proposed change | When it earns its place |
| --- | --- | --- |
| Leo's top-level route and the terminal study both contain decisions and resolutions. The live renderer searches the workspace for one inspection and one commit. | Give each live step an explicit view reference and resource bindings. Keep choices, feedback and transitions in the top-level workflow. Build preview and player from that route. | Before adding a second inspection or a case that ends without a commit. |
| A session has one personal excerpt, while the workspace has one shared instruction path. The terminal assumes two loaded files. | Let a session list the resource IDs it loaded. A resource owns its display path and content. Separate IDs let two people have different contents at the same personal path. Render the list and count from the bindings. | When a case needs another instruction scope, more files or different session contents. |
| Catalog field lists, TypeScript types and the schema can drift. Catalog membership also mixes live and study-only scenes. | Have each catalog entry reference one schema definition and declare its supported surface. Test that every live entry has a renderer and a valid example. Retain semantic validators for references. | When integrating schema validation into the build. |
| Authors currently copy a whole case to try a new one. | Provide a minimal playable starter and a validation/preview command for one file, independent of inbox publication. Show the first invalid field and its step ID. | After the shared build validator lands, so editor, CLI and build use the same rules. |

### Scene-owned resources

Embed resources where authors use them. Each scene type defines its own `resources` shape. A terminal accepts sessions and their loaded files. A dialogue accepts speaker IDs, lines and optional reply choices. A directory listing accepts a root and entries. Omit resource fields that the interaction does not use. A scene with no resources can omit the block entirely.

Promote a resource to the challenge level when several consumers need the same authored object. The following proposed fragment puts the shared file in the same JSON document as the scenes. Leo's personal file and Mara's dialogue line stay inline.

```json
{
  "resources": {
    "files": {
      "project-guide": { "path": "CLAUDE.md", "text": "Run npm test before opening a PR." }
    }
  },
  "steps": [
    {
      "id": "inspect-leo",
      "sceneId": "terminal",
      "resources": {
        "sessions": [{
          "characterId": "leo",
          "files": [
            { "fileId": "project-guide" },
            { "path": "~/.claude/CLAUDE.md", "text": "Include verification commands in handoffs." }
          ]
        }]
      },
      "next": "browse-checkout"
    },
    {
      "id": "browse-checkout",
      "sceneId": "directory-listing",
      "resources": { "root": "cart-api", "entries": [{ "fileId": "project-guide" }] },
      "next": "ask-mara"
    },
    {
      "id": "ask-mara",
      "sceneId": "dialogue",
      "resources": {
        "lines": [{ "characterId": "mara", "text": "We keep unit tests beside the module they cover." }]
      },
      "next": "apply-fix"
    }
  ]
}
```

This fragment illustrates a future contract. The current v1 player does not execute it. For a file slot, the future schema should accept exactly one of an inline file or a file reference. Validate the scene-specific shape and resolve typed references during publication. Report missing references at the consuming step and field. Pass only the resolved scene data to its renderer. The engine follows transitions and owns retries and archive state. Verify that editing the shared file once changes both views and that two session-local files can have the same path with different contents.

### Upcoming scene needs

- **File editing.** A file should carry its path, source text and an optional language hint so the same resource can open in a terminal, a read-only viewer or an editor. Plan for syntax highlighting in Java, TypeScript, Markdown and YAML. For Markdown, the editable content is the Markdown source itself. Keep the authored file as the starting point and any learner edits in the current attempt so a replay can start fresh.
- **CI pipeline inspection.** A learner should be able to open a pipeline run, identify its jobs and inspect an individual job's status and log. Allow the pipeline scene to own its run and job data and to reference a log when another scene needs the same output. The existing single-command CI excerpt remains useful for a case that needs only one result.

These are design inputs for future scenes. Define the editing interactions, grading rules and detailed pipeline fields with the first challenge that uses each.

The first design decision for that migration is whether each new scene fits an existing progression rule (inspect, choose, resolve) or needs a new engine action. A different visual presentation can often reuse the rule. Defer conditional transitions, scoring expressions and a general workflow language until a specified case needs them.
