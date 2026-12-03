# Challenge terminal implementation plan

The [feature spec](../specs/challenge-terminal.md) defines the published experience and authoring contract. Before this revision the live renderer read prose evidence choices. The [design study](../game/design-snapshots/challenge-terminal.html) already demonstrated simulated command selection with authored session and file contents.

| Acceptance criteria | Implementation and verification |
| --- | --- |
| T1 | Update the case and [study fixture](../game/design-snapshots/challenge-terminal.json). Check that the published start step selects the terminal scene, that Leo’s command prompt opens first and that the standalone preview matches the authored data. |
| T2 | Render session and file choices from the workspace. Exercise the command sequence in both sessions and read the common project path and each personal path. Check the visible command, filename, output and focus after each selection. |
| T3 | Use the authored decision target when leaving the terminal. Exercise each wrong fix, optional hint and retry. Verify that the successful fix resolves the case and that inspection alone records no mistakes. |
| T4 | Compose the updated file from the project file and commit line. Render the scope explanation beside it. Check the transcript, Archive, replay and narrow layout. |
| T5 | Validate the workspace references and exercise the renderer with different scenario data. Run the repository tests and build, then walk the live case in a desktop browser. Keep an ordinary prose challenge in regression coverage. |

The [project verification workflow](../AGENTS.md) describes the local commands and browser checks.

## Scene-resource migration

Move Leo's live route to v2. Keep the standalone design snapshot and the v1 reader compatible. Verify shared file resolution, session-local file identity, retry, replay and archived commit output with publication tests and a browser playthrough.
