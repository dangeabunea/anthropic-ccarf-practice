import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import test from "node:test";
import { compileScenes } from "../scripts/challenge-scenes.mjs";
import { validateEndingArtwork } from "../scripts/ending-artwork.mjs";
import { ChallengeVisit } from "../src/challenge.ts";
import { createChallengeView } from "../src/challenge-view.ts";

const json = async path => JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"));
const { scenarioIds } = await json("../content/prototype.json");
const { characters } = await json("../assets/characters/characters.json");
const endingArtwork = await json("../assets/challenge-endings/artwork.json");

test("ending artwork covers each published challenge and rejects invalid crops or IDs", async () => {
  const png = await readFile(new URL(`../assets/challenge-endings/${endingArtwork.file}`, import.meta.url));
  validateEndingArtwork(endingArtwork, png, scenarioIds);
  const invalid = structuredClone(endingArtwork);
  const id = scenarioIds[0];
  invalid.panels[id][0] = invalid.width;
  assert.throws(() => validateEndingArtwork(invalid, png, scenarioIds), /Ending artwork crop exceeds the image/);
  delete invalid.panels[id];
  assert.throws(() => validateEndingArtwork(invalid, png, scenarioIds), /Missing ending artwork/);
  invalid.panels["other-case"] = [0, 0, 10, 10];
  assert.throws(() => validateEndingArtwork(invalid, png, scenarioIds), /Unknown challenge/);
});

for (const id of scenarioIds) {
  test(`play and archive the published v3 route for ${id}`, async () => {
    const scenario = compileScenes(await json(`../content/scenarios/${id}.json`));
    const visit = new ChallengeVisit();
    const view = createChallengeView({ scenarios: [scenario], characters, endingArtwork }, visit);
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

    const outcome = screen();
    assert.match(outcome, /<h2[^>]+data-challenge-focus[^>]*>Challenge Resolved<\/h2>/);
    assert.match(outcome, /src="\.\/retro-endings\.png" alt=""/);
    assert.match(outcome, /Challenge Resolved.*<h3>Evidence<\/h3>.*<h3>Why it worked<\/h3>.*<h3>References<\/h3>.*Return to Inbox/s);
    assert.doesNotMatch(outcome, /data-kind="correct"|Review your choices/);
    view.leave();
    assert.match(view.render("archive"), new RegExp(`#challenges/${id}`));
    const archived = view.render(id, { archive: true });
    assert.match(archived, /Challenge Resolved.*retro-endings\.png.*Evidence.*Why it worked.*References.*Return to Archive/s);
    assert.doesNotMatch(archived, /data-kind="correct"/);
    view.act("challenge-replay", id);
    assert.match(screen(), /Begin investigation/);
  });
}
