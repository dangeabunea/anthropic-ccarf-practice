import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { ChallengeVisit } from "../src/challenge.ts";

const scenario = JSON.parse(readFileSync(new URL("../content/scenarios/works-on-my-machine.json", import.meta.url)));
const [evidence, decision, resolution] = scenario.steps;
const [weak, clue] = evidence.options;
const [personal, skill, fix] = decision.options;

function reachDecision(visit) {
  visit.open(scenario);
  visit.begin();
  visit.finishInspection();
}

test("a new message opens at its briefing and abandoning it preserves only read status", () => {
  const visit = new ChallengeVisit();
  assert.equal(visit.read.has(scenario.id), false);
  const prose = structuredClone(scenario);
  delete prose.steps[0].sceneId;
  visit.open(prose);
  assert.equal(visit.attempt.phase, "briefing");
  assert.equal(visit.read.has(scenario.id), true);
  visit.choose(clue.id);
  assert.equal(visit.attempt.phase, "briefing");
  visit.begin();
  visit.choose(weak.id);
  assert.equal(visit.attempt.phase, "choices");
  assert.equal(visit.attempt.message, weak.reveal);
  assert.deepEqual(visit.attempt.mistakes, []);
  visit.choose(clue.id);
  assert.equal(visit.attempt.phase, "finding");
  assert.equal(visit.attempt.message, clue.reveal);
  visit.choose(fix.id);
  assert.equal(visit.archive.size, 0);
  visit.advance();
  assert.equal(visit.attempt.step.id, decision.id);
  visit.leave();
  assert.equal(visit.attempt, undefined);
  visit.open(scenario);
  assert.equal(visit.attempt.phase, "briefing");
  assert.equal(visit.attempt.message, "");
});

test("wrong fixes require recovery, reveal one requested hint, and enter the debrief once each", () => {
  const visit = new ChallengeVisit();
  reachDecision(visit);
  for (const mistake of [personal, personal, skill]) {
    visit.choose(mistake.id);
    assert.equal(visit.attempt.phase, "recovery");
    assert.equal(visit.attempt.message, mistake.consequence);
    visit.choose(fix.id);
    assert.equal(visit.archive.size, 0);
    visit.retry();
    assert.equal(visit.attempt.phase, "choices");
    assert.equal(visit.attempt.step.id, decision.id);
  }
  assert.equal(visit.attempt.hinted.size, 0);
  visit.choose(skill.id);
  visit.showHint();
  visit.showHint();
  assert.deepEqual([...visit.attempt.hinted], [decision.id]);
  visit.retry();
  visit.choose(fix.id);
  const report = visit.archive.get(scenario.id);
  assert.equal(visit.attempt.phase, "resolved");
  assert.equal(report.consequence, fix.consequence);
  assert.equal(report.debrief, resolution.debrief);
  assert.deepEqual(report.references, resolution.references);
  assert.deepEqual(report.mistakes, [personal, skill].map(option => ({
    stepId: decision.id, optionId: option.id, label: option.label,
    consequence: option.consequence, mistakeDebrief: option.mistakeDebrief,
  })));
});

test("replay keeps the last completed debrief until a fresh resolution replaces it", () => {
  const visit = new ChallengeVisit();
  reachDecision(visit);
  visit.choose(personal.id);
  visit.showHint();
  visit.retry();
  visit.choose(fix.id);
  const first = visit.archive.get(scenario.id);
  reachDecision(visit);
  assert.equal(visit.attempt.hinted.size, 0);
  visit.choose(skill.id);
  visit.leave();
  assert.strictEqual(visit.archive.get(scenario.id), first);
  reachDecision(visit);
  visit.choose(fix.id);
  assert.equal(visit.archive.size, 1);
  assert.deepEqual(visit.archive.get(scenario.id).mistakes, []);
  const nextVisit = new ChallengeVisit();
  assert.equal(nextVisit.read.size, 0);
  assert.equal(nextVisit.archive.size, 0);
});
test("a terminal investigation opens files only after expanding that session's context", () => {
  const visit = new ChallengeVisit();
  visit.open(scenario);
  visit.begin();
  assert.equal(visit.attempt.sessionId, "leo");
  visit.inspect("personal");
  assert.equal(visit.attempt.inspectionMode, "prompt");
  visit.inspect("context");
  visit.inspect("all");
  visit.inspect("personal");
  assert.equal(visit.attempt.inspectionMode, "personal");
  visit.selectSession("mara");
  assert.equal(visit.attempt.inspectionMode, "prompt");
  visit.selectSession("leo");
  assert.equal(visit.attempt.inspectionMode, "personal");
  visit.finishInspection();
  assert.equal(visit.attempt.step.id, "apply-fix");
  assert.equal(visit.attempt.message, "");
});
