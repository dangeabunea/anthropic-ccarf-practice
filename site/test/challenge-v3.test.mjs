import test from "node:test";
import assert from "node:assert/strict";
import { compileScenes } from "../scripts/challenge-scenes.mjs";

function scenario() {
  return {
    id: "qa-fixture", schemaVersion: 3, domainId: 3, title: "QA fixture", difficulty: "Easy", minutes: 3,
    objectiveIds: ["3.1"], characterIds: ["leo"], senderId: "leo",
    briefing: { sections: [{ type: "text", text: "Inspect the result." }] },
    start: "inspect",
    steps: [
      { id: "inspect", type: "evidence", sections: [
        { type: "heading", text: "QA evidence" },
        { type: "qa-case", when: "A buyer asks for stock", expected: "Check availability" },
        { type: "choices", options: [{ id: "finish", label: "Finish", reveal: "Done.", next: "done" }] },
      ] },
      { id: "done", type: "resolution", sections: [
        { type: "outcome" }, { type: "text", heading: "Debrief", text: "The result is known." },
        { type: "mistake-review" }, { type: "references", references: [{ label: "Docs", url: "https://code.claude.com/" }] },
      ] },
    ],
  };
}

test("v3 compiles the ordered section model and workflow from the same choices", () => {
  const compiled = compileScenes(scenario());
  assert.deepEqual(compiled.steps[0].scene.map(section => section.type), ["heading", "qa-case", "choices"]);
  assert.equal(compiled.steps[0].options[0].next, "done");
  assert.equal(compiled.briefingScene[0].text, "Inspect the result.");
});

test("v3 locates invalid QA and controls by scenario, step, and section", () => {
  for (const patch of [{ type: "unknown" }, { expected: undefined }, { when: "  " }, { actual: "" }]) {
    const raw = scenario();
    Object.assign(raw.steps[0].sections[1], patch);
    assert.throws(() => compileScenes(raw), /qa-fixture\/inspect\/sections\/1/);
  }
  const raw = scenario();
  raw.steps[0].sections.reverse();
  assert.throws(() => compileScenes(raw), /qa-fixture\/inspect\/sections\/0/);
});

test("v3 allows disabling entry feedback on evidence but rejects it on resolutions", () => {
  const raw = scenario();
  raw.steps[0].entryFeedback = "none";
  assert.equal(compileScenes(raw).steps[0].entryFeedback, "none");
  raw.steps[1].entryFeedback = "none";
  assert.throws(() => compileScenes(raw), /Invalid challenge qa-fixture.*\/steps\/1/);
});

test("v2 scenarios still compile for the shared player", () => {
  const raw = scenario();
  raw.schemaVersion = 2;
  raw.briefing = "Inspect the result.";
  raw.steps = [
    { type: "evidence", id: "inspect", prompt: "Inspect", options: [{ id: "finish", label: "Finish", reveal: "Done.", next: "done" }] },
    { type: "resolution", id: "done", debrief: "Done.", references: [{ label: "Docs", url: "https://code.claude.com/" }] },
  ];
  const compiled = compileScenes(raw);
  assert.equal(compiled.steps[0].options[0].next, "done");
  assert.equal(compiled.steps[1].debrief, "Done.");
});
