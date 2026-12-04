# Challenge resolution

Each published challenge ends with **Challenge Resolved**. Use the approved pixel-art panels as the visible completion banner, with the same wording in an accessible heading. Apply the [Rose Studio visual guide](../game/visual-design.md) and the [shared challenge rendering architecture](challenge-scene-rendering.md).

## Acceptance criteria

- The final screen displays the correct panel from the supplied image. It scales proportionally on narrow screens, and the completion heading receives focus when the learner resolves the case.
- Below the banner, show the outcome sentence, **Evidence**, **Why it worked**, optional **Review your choices**, and **References**, then the return and replay actions.
- Show the primary evidence immediately. Preserve case-specific artifacts and keep longer supplementary excerpts expandable where the renderer already supports it.
- Live completion and Archive share this content and ordering. The return action points to the learner’s current folder.
- Keep the panel coordinates and their case IDs in a separate artwork manifest. Build validation rejects missing published panels, unknown IDs, and out-of-bounds crops. The supplied pixels and lettering are rendered from the original sheet.

See the [implementation plan](../plans/challenge-resolution.md).
