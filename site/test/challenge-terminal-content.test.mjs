import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

function read(path) {
  return readFileSync(new URL(path, import.meta.url), "utf8");
}

test("the approved terminal preview matches the authored scenario and its references", () => {
  const scenario = JSON.parse(read("../content/scenarios/works-on-my-machine.json"));
  const fixture = JSON.parse(read("../../game/design-snapshots/challenge-terminal.json"));
  const preview = read("../../game/design-snapshots/challenge-terminal.html");
  const embedded = preview.match(/<script type="application\/json" id="fixture">([\s\S]*?)<\/script>/);
  assert.ok(embedded, "The standalone preview needs an embedded scenario");
  assert.deepEqual(JSON.parse(embedded[1]), fixture);
  assert.deepEqual(fixture, {
    scenarioId: scenario.id, briefing: scenario.briefing, start: scenario.start, ...scenario.terminal,
  });
  const { files, sessions, projectInstructions, steps } = scenario.terminal;
  const paths = new Set(files.map(file => file.path));
  assert.equal(paths.size, files.length);
  assert.ok(paths.has(projectInstructions));
  assert.deepEqual(sessions.map(session => session.characterId).sort(), [...scenario.characterIds].sort());
  assert.equal(steps[0].id, scenario.start);
  const byId = new Map(steps.map(step => [step.id, step]));
  assert.equal(byId.size, steps.length);
  for (const step of steps) {
    if (step.next) assert.ok(byId.has(step.next), step.next);
    if (step.reviewFile) assert.ok(paths.has(step.reviewFile), step.reviewFile);
    for (const answer of step.options ?? []) {
      if (answer.correct) assert.equal(byId.get(answer.next)?.type, "resolution");
    }
  }
});
