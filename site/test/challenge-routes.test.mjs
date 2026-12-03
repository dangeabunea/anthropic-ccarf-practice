import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import test from "node:test";
import { compileScenes } from "../scripts/challenge-scenes.mjs";
import { ChallengeVisit } from "../src/challenge.ts";
import { createChallengeView } from "../src/challenge-view.ts";

const json = async path => JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"));
const { scenarioIds } = await json("../content/prototype.json");
const { characters } = await json("../assets/characters/characters.json");

for (const id of scenarioIds) {
  test(`play and archive the published v3 route for ${id}`, async () => {
    const scenario = compileScenes(await json(`../content/scenarios/${id}.json`));
    const visit = new ChallengeVisit();
    const view = createChallengeView({ scenarios: [scenario], characters }, visit);
    const screen = () => view.render(id);
    assert.match(screen(), /Begin investigation/);
    view.act("challenge-begin", "");

    for (let count = 0; count <= scenario.steps.length * 2 && !visit.archive.has(id); count++) {
      const { phase, step } = visit.attempt;
      if (phase === "finding") {
        assert.match(screen(), /data-action="challenge-continue"/);
        view.act("challenge-continue", "");
      } else if (step.sceneId === "terminal") {
        assert.match(screen(), /data-action="challenge-finish-inspection"/);
        view.act("challenge-finish-inspection", "");
      } else if (step.fields) {
        assert.match(screen(), /data-challenge-fields/);
        view.selectFields(step.requiredFields);
      } else {
        const option = step.options.find(option => option.correct === true ||
          (step.type === "evidence" && option.next !== step.id));
        assert.ok(option, step.id);
        assert.ok(screen().includes(`data-action="challenge-choice" value="${option.id}"`), step.id);
        view.act("challenge-choice", option.id);
      }
    }

    assert.match(screen(), /Challenge resolved/);
    view.leave();
    assert.match(view.render("archive"), new RegExp(`#challenges/${id}`));
    assert.match(view.render(id, { archive: true }), /Return to Archive/);
    view.act("challenge-replay", id);
    assert.match(screen(), /Begin investigation/);
  });
}
