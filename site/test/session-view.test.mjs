import { compileScenes } from "../scripts/challenge-scenes.mjs";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { committedFile, sessionView } from "../src/session-view.ts";

const scenario = compileScenes(JSON.parse(readFileSync(new URL("../content/scenarios/works-on-my-machine.json", import.meta.url))));
const inspection = scenario.steps[0];
const commit = scenario.steps[2].resources.commit;
const names = new Map([["leo", "Leo"], ["mara", "Mara"]]);
const render = (actor, mode) => sessionView(inspection, names, actor, mode);

test("session commands uncover paths and open the selected owner's instructions", () => {
  assert.match(render("leo", "prompt"), /value="context"[^>]*>[^<]*\/context</);
  assert.doesNotMatch(render("leo", "prompt"), /~\/\.claude\/CLAUDE.md/);
  assert.match(render("leo", "context"), /value="all"[^>]*>[^<]*\/context all</);
  const paths = render("mara", "all");
  assert.match(paths, /value="file-0"[^>]*>[^<]*CLAUDE.md</);
  assert.match(paths, /value="file-1"[^>]*>~\/\.claude\/CLAUDE.md</);
  assert.match(render("mara", "file-1"), /one short paragraph/);
  assert.doesNotMatch(render("leo", "file-1"), /one short paragraph/);
  for (const actor of names.keys()) assert.match(render(actor, "file-0"), /Use named exports/);
  assert.match(paths, /challenge-finish-inspection/);
});

test("the committed project file shows the shell read and scoped team guidance", () => {
  const file = committedFile(commit);
  assert.match(file, /\$ cat CLAUDE.md/);
  assert.match(file, /Use named exports/);
  assert.match(file, /Place each unit test/);
  assert.match(file, /tracked project file/);
  assert.doesNotMatch(file, /one short paragraph/);
});
