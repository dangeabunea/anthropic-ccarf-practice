import assert from "node:assert/strict";
import test from "node:test";
import { createPracticeResultsService } from "../src/practice-results.ts";
import { browserValidator, validate } from "../src/practice-results-validator.ts";

const key = "ccarf.practiceResults";
const now = () => new Date("2026-12-04T12:00:00Z");
const questions = [
  { id: "q01", task: "1.1", options: [{ id: "a" }, { id: "b" }], correct: "a" },
  { id: "q02", task: "1.2", options: [{ id: "a" }, { id: "b" }, { id: "c" }], correct: ["a", "b"] },
];
const attempt = {
  position: 1, finished: false, confirmed: ["q01", "q02"],
  answers: { q01: ["b"], q02: ["b", "a"] },
};
function fixture() {
  const data = new Map();
  const storage = () => ({
    getItem: k => data.get(k) ?? null,
    setItem: (k, value) => data.set(k, value),
    removeItem: k => data.delete(k),
  });
  const warnings = [];
  const open = (guideVersion = "1.1", overrides = {}) => createPracticeResultsService({
    guideVersion, storage, validate, now, warn: warning => warnings.push(warning), ...overrides,
  });
  return { data, open, warnings };
}

test("final confirmation stores a scored snapshot before the results screen", () => {
  const { open, data } = fixture();
  const service = open();
  assert.deepEqual(service.getAll(), { version: 1, guides: {} });
  assert.equal(service.getDomain(1), null);
  assert.deepEqual(service.saveCompletedAttempt(1, questions, attempt), { success: true });
  const result = open().getDomain(1);
  assert.deepEqual(result, {
    completedAt: now().toISOString(), score: { correct: 1, total: 2 },
    questions: {
      q01: { objective: "1.1", selected: ["b"], correct: false },
      q02: { objective: "1.2", selected: ["b", "a"], correct: true },
    },
  });
  assert.deepEqual(JSON.parse(data.get(key)).guides["1.1"].domains,
    { 1: result, 2: null, 3: null, 4: null, 5: null });
  result.questions.q01.correct = true;
  assert.equal(service.getDomain(1).questions.q01.correct, false);
});

test("replacement, retrieval and clearing isolate guides, domains and unrelated storage", () => {
  const { open, data } = fixture();
  const old = open("1.0");
  const current = open();
  data.set("other", "keep");
  old.saveCompletedAttempt(1, questions, attempt);
  current.saveCompletedAttempt(1, questions, attempt);
  current.saveCompletedAttempt(2, questions.map(q => ({ ...q, task: "2.1" })), attempt);
  const revised = [{ ...questions[0], correct: "b" }];
  current.saveCompletedAttempt(1, revised, {
    ...attempt, position: 0, answers: { q01: ["b"] }, confirmed: ["q01"],
  });
  assert.deepEqual(current.getDomain(1).score, { correct: 1, total: 1 });
  assert.deepEqual(current.getDomain(1, "1.0").score, { correct: 1, total: 2 });
  assert.deepEqual(current.getAvailableGuideVersions().sort(), ["1.0", "1.1"]);
  assert.deepEqual(current.clearDomain(1), { success: true });
  assert.equal(current.getDomain(1), null);
  assert.ok(current.getDomain(2));
  assert.ok(old.getDomain(1));
  current.clearDomain(1, "1.0");
  assert.deepEqual(current.getAvailableGuideVersions(), ["1.1"]);
  assert.deepEqual(current.clearAll(), { success: true });
  assert.deepEqual([...data], [["other", "keep"]]);
});

test("invalid attempts cannot replace a completed result", () => {
  const { open, data } = fixture();
  const service = open();
  service.saveCompletedAttempt(1, questions, attempt);
  const saved = data.get(key);
  for (const changes of [
    { confirmed: ["q01"] }, { confirmed: ["q01", "q01"] }, { answers: {} },
    ...[["a"], ["a", "a"], ["a", "invalid"]].map(q02 => ({ answers: { q01: ["a"], q02 } })),
  ]) {
    assert.deepEqual(service.saveCompletedAttempt(1, questions, { ...attempt, ...changes }),
      { success: false, reason: "invalid-attempt" });
  }
  assert.equal(service.saveCompletedAttempt(2, questions, attempt).success, false);
  assert.equal(service.saveCompletedAttempt(1, [], attempt).success, false);
  assert.equal(data.get(key), saved);
});

test("standalone browser schema and service reject invalid records and preserve original bytes", async () => {
  const browser = await import(`data:text/javascript,${encodeURIComponent(browserValidator())}`);
  const { open, data, warnings } = fixture();
  const service = open("1.1", { validate: browser.validate });
  assert.ok(service.saveCompletedAttempt(1, questions, attempt).success);
  const valid = data.get(key);
  assert.ok(browser.validate(JSON.parse(valid)));
  for (const [schemaError, mutate] of [
    [true, d => { delete d[5]; }],
    [true, d => { d[6] = null; }],
    [true, d => { d[1].extra = 1; }],
    [true, d => { d[1].questions.q01.selected = ["a", "a"]; }],
    [true, d => { d[1].questions.q01.correct = 1; }],
    [false, d => { d[1].score.correct = 0; }],
    [false, d => { d[1].score.total = 4; }],
    [false, d => { d[1].questions.q01.objective = "2.1"; }],
    [false, d => { d[1].completedAt = "2026-02-30T00:00:00Z"; }],
  ]) {
    const doc = JSON.parse(valid);
    mutate(doc.guides["1.1"].domains);
    if (schemaError) assert.equal(browser.validate(doc), false);
    const raw = JSON.stringify(doc);
    data.set(key, raw);
    assert.equal(service.getDomain(1), null);
    assert.equal(service.saveCompletedAttempt(1, questions, attempt).reason, "invalid-storage");
    assert.equal(data.get(key), raw);
  }
  data.set(key, "private malformed data");
  assert.equal(service.clearDomain(1).reason, "invalid-storage");
  data.set(key, '{"version":2}');
  assert.equal(service.saveCompletedAttempt(1, questions, attempt).reason, "unsupported-version");
  assert.equal(data.get(key), '{"version":2}');
  assert.ok(warnings.length > 0);
  assert.doesNotMatch(JSON.stringify(warnings), /private|q01/);
  assert.ok(service.clearAll().success);
  assert.equal(data.has(key), false);
});

test("blocked storage access and quota failures leave practice usable", () => {
  const { open } = fixture();
  const fail = () => { throw new Error("blocked"); };
  const blocked = open("1.1", { storage: fail });
  assert.equal(blocked.getDomain(1), null);
  assert.equal(blocked.clearAll().reason, "storage-unavailable");
  const full = open("1.1", { storage: () => ({ getItem: () => null, setItem: fail }) });
  assert.equal(full.saveCompletedAttempt(1, questions, attempt).reason, "storage-unavailable");
});
