import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { publishCatalog } from "../scripts/publish.mjs";
import { createChallengeView } from "../src/challenge-view.ts";
import { ChallengeVisit } from "../src/challenge.ts";

async function json(path) {
  return JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"));
}

test("the Orbit Gardens draft plays from command design to a tested release and clean replay", async () => {
  const [scenario, bank, manifest, registry] = await Promise.all([
    json("../content/scenarios/same-game-different-patch-notes.json"),
    json("../../v1.0-july2026/practice-questions/domain3-questions.json"),
    json("../content/prototype.json"),
    json("../assets/characters/characters.json"),
  ]);
  assert.ok(!manifest.scenarioIds.includes(scenario.id));
  const catalog = publishCatalog({
    manifest: { ...manifest, scenarioIds: [scenario.id] },
    bank, characters: registry.characters, scenarios: [scenario], campaigns: [],
  });
  assert.deepEqual(scenario.objectiveIds, ["3.2"]);
  const visit = new ChallengeVisit();
  const view = createChallengeView(catalog, visit);
  const inbox = { domain: 3 };
  const screen = () => view.render(scenario.id, inbox);
  const act = (name, value = "") => view.act(`challenge-${name}`, value);
  assert.match(view.render(undefined, inbox), /Same game, different patch notes/);
  assert.match(screen(), /Orbit Gardens/);
  act("begin");
  act("choice", "compare-drafts");
  act("continue");

  const decisions = [
    ["choose-command", "project-command"],
    ["choose-frontmatter", "manual-git"],
    ["choose-inputs", "verify-supplied-refs"],
    ["choose-output-rules", "rules-and-example"],
    ["rehearse", "sign-off"],
  ];
  const mistakeIds = [];
  for (const [stepId, correctId] of decisions) {
    assert.equal(visit.attempt.step.id, stepId);
    assert.equal(visit.archive.size, 0);
    for (const option of visit.attempt.step.options.filter(option => !option.correct)) {
      act("choice", option.id);
      assert.equal(visit.attempt.phase, "recovery");
      assert.equal(visit.attempt.message, option.consequence);
      if (!visit.attempt.hinted.has(stepId)) {
        assert.match(screen(), /Show a hint/);
        act("hint");
      }
      assert.match(screen(), /<h2>Hint<\/h2>/);
      act("retry");
      assert.equal(visit.attempt.step.id, stepId);
      assert.equal(visit.attempt.phase, "choices");
      mistakeIds.push(option.id);
    }
    act("choice", correctId);
    act("continue");
  }
  assert.match(screen(), /Challenge resolved/);
  assert.deepEqual(visit.archive.get(scenario.id).mistakes.map(option => option.optionId), mistakeIds);
  view.leave();
  assert.match(view.render("archive", inbox), /Same game, different patch notes/);
  act("replay", scenario.id);
  assert.match(screen(), /Begin investigation/);
  assert.deepEqual(visit.attempt.mistakes, []);
});
