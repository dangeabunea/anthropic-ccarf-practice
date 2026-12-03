import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { validateSceneReferences } from "../scripts/scene-catalog.mjs";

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
  assert.equal(fixture.scenarioId, scenario.id);
  assert.equal(fixture.start, scenario.start);
  const { files, sessions, projectInstructions, steps } = fixture;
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
      if (answer.correct) assert.equal(byId.get(answer.next)?.sceneId, "commit");
    }
  }
});

test("the case records where each scene takes place and links it to authored evidence", () => {
  const terminal = JSON.parse(read("../../game/design-snapshots/challenge-terminal.json"));
  const { characterIds } = JSON.parse(read("../content/scenarios/works-on-my-machine.json"));
  const files = new Map(terminal.files.map(file => [file.path, file]));
  const steps = new Map(terminal.steps.map(step => [step.id, step]));
  assert.equal(steps.get("investigate").sceneId, "terminal");
  assert.equal(steps.get("investigate").sessions, true);
  assert.match(terminal.commitExplanation, /personal/);
  assert.equal(files.get("logs/ci.log").sceneId, "ci-run");
  assert.equal(files.get("logs/ci.log").exitCode, 0);
  const review = steps.get("review");
  assert.equal(review.sceneId, "pr-comment");
  assert.ok(characterIds.includes(review.authorId));
  assert.equal(files.get(review.reviewFile).sceneId, "code");
  assert.equal(steps.get(review.next).sceneId, "decision");
  assert.ok(terminal.steps.every(step => step.sceneId !== "dialogue"));
  const commitStep = steps.get("commit-convention");
  assert.equal(steps.get(commitStep.next).sceneId, "resolution");
  const commit = commitStep;
  assert.equal(commit.sceneId, "commit");
  assert.equal(commit.path, terminal.projectInstructions);
  assert.ok(files.has(commit.path));
  assert.ok(commit.addedLine.trim());
});

test("different cases reuse a dialogue definition and invalid scene references fail publication", () => {
  const catalog = JSON.parse(read("../content/scene-catalog.json"));
  const preview = read("../../game/design-snapshots/challenge-terminal.html");
  const embedded = preview.match(/<script type="application\/json" id="scene-catalog">([\s\S]*?)<\/script>/);
  assert.deepEqual(JSON.parse(embedded[1]), catalog);
  const scenario = JSON.parse(read("../content/scenarios/works-on-my-machine.json"));
  validateSceneReferences(catalog, [scenario]);
  const question = {
    id: "ask-reviewer", sceneId: "dialogue", authorId: "mara", speaker: "Mara",
    question: "Which test failed in CI?",
    replies: [{ id: "unit", label: "The unit test.", response: "Check the summary in the log." }],
  };
  const another = { id: "another-case", terminal: { steps: [question], files: [] } };
  const third = {
    id: "third-case",
    terminal: { steps: [{ ...question, id: "ask-teammate", question: "What changed in the pull request?" }], files: [] },
  };
  validateSceneReferences(catalog, [scenario, another, third]);
  delete question.replies;
  assert.throws(() => validateSceneReferences(catalog, [another]), /ask-reviewer.*replies/);
  question.sceneId = "missing";
  assert.throws(() => validateSceneReferences(catalog, [another]), /ask-reviewer.*missing/);
});

test("Leo authors the playable route once and shares one project instruction file", () => {
  const scenario = JSON.parse(read("../content/scenarios/works-on-my-machine.json"));
  assert.equal(scenario.schemaVersion, 3);
  assert.equal(scenario.terminal, undefined);
  const [inspection, , resolution] = scenario.steps;
  assert.equal(inspection.options, undefined);
  const project = resolution.sections.find(section => section.type === "commit-preview").commit.fileId;
  assert.ok(scenario.resources.files[project].text);
  for (const session of inspection.sections.find(section => section.type === "terminal").resources.sessions) {
    assert.equal(session.files[0].fileId, project);
    assert.equal(session.files[1].path, "~/.claude/CLAUDE.md");
  }
});
