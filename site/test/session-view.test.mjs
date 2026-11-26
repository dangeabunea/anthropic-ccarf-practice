import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { committedFile, sessionView } from "../src/session-view.ts";

const scenario = JSON.parse(readFileSync(new URL("../content/scenarios/works-on-my-machine.json", import.meta.url)));
const workspace = { ...scenario.terminal, commitExplanation: "A fresh checkout includes this rule." };
const names = new Map([["leo", "Leo"], ["mara", "Mara"]]);
const render = (actor, mode) => sessionView(workspace, names, actor, mode);

test("session commands uncover paths and open the selected owner's instructions", () => {
  assert.match(render("leo", "prompt"), /value="context"[^>]*>[^<]*\/context</);
  assert.doesNotMatch(render("leo", "prompt"), /~\/\.claude\/CLAUDE.md/);
  assert.match(render("leo", "context"), /value="all"[^>]*>[^<]*\/context all</);
  const paths = render("mara", "all");
  assert.match(paths, /value="project"[^>]*>[^<]*CLAUDE.md</);
  assert.match(paths, /value="personal"[^>]*>~\/\.claude\/CLAUDE.md</);
  assert.match(render("mara", "personal"), /one short paragraph/);
  assert.doesNotMatch(render("leo", "personal"), /one short paragraph/);
  for (const actor of names.keys()) assert.match(render(actor, "project"), /Use named exports/);
  assert.match(paths, /challenge-finish-inspection/);
});

test("the committed project file shows the shell read and scoped team guidance", () => {
  const file = committedFile(workspace);
  assert.match(file, /\$ cat CLAUDE.md/);
  assert.match(file, /Use named exports/);
  assert.match(file, /Place each unit test/);
  assert.match(file, /A fresh checkout includes this rule/);
  assert.doesNotMatch(file, /one short paragraph/);
});
