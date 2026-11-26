import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import test from "node:test";
import { answerFeedback, isCorrect, recordAnswer } from "../src/study.ts";

async function json(path) {
  return JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"));
}

const bank = await json("../../v1.0-july2026/practice-questions/domain3-questions.json");
test("single and multiple responses require the exact correct choices", () => {
  const single = bank.questions.find(question => typeof question.correct === "string");
  const multiple = bank.questions.find(question => Array.isArray(question.correct));
  assert.equal(isCorrect(single, [single.correct]), true);
  assert.equal(isCorrect(single, []), false);
  assert.equal(isCorrect(multiple, [...multiple.correct].reverse()), true);
  assert.equal(isCorrect(multiple, multiple.correct.slice(1)), false);
  const distractor = multiple.options.find(option => !multiple.correct.includes(option.id));
  assert.equal(isCorrect(multiple, [...multiple.correct, distractor.id]), false);
});

test("choices lock automatically once the required selection is complete", () => {
  const attempt = { answers: {}, confirmed: [] };
  const q01 = bank.questions.find(q => q.id === "q01");
  const q28 = bank.questions.find(q => q.id === "q28");
  assert.equal(recordAnswer(attempt, q01, ["b"]), true);
  assert.equal(recordAnswer(attempt, q01, ["a"]), false);
  assert.deepEqual(attempt.answers.q01, ["b"]);
  assert.equal(recordAnswer(attempt, q28, ["c"]), false);
  assert.deepEqual(attempt.confirmed, ["q01"]);
  assert.equal(recordAnswer(attempt, q28, ["c", "e"]), true);
  assert.deepEqual(attempt.confirmed, ["q01", "q28"]);
});

test("feedback gives the explanation for an exact match and only relevant choices for a miss", () => {
  for (const id of ["q01", "q28"]) {
    const question = bank.questions.find(q => q.id === id);
    const key = [question.correct].flat();
    assert.deepEqual(answerFeedback(question, key), { explanation: question.explanation });
    const wrong = question.options.find(option => !key.includes(option.id));
    const selected = [...key.slice(1), wrong.id];
    assert.deepEqual(answerFeedback(question, selected), {
      mistakes: [wrong],
      correctAnswers: question.options.filter(option => key.includes(option.id)),
    });
  }
});
