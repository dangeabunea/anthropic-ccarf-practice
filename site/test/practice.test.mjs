import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { createAttempt, advancePractice } from "../src/practice.ts";
import { recordAnswer, practiceScore } from "../src/study.ts";

const bank = JSON.parse(await readFile(new URL("../../v1.0-july2026/practice-questions/domain3-questions.json", import.meta.url)));
const questions = ["q01", "q09", "q28"].map(id => bank.questions.find(question => question.id === id));

test("the sample advances only on submitted answers and tallies only its objectives", () => {
  const attempt = createAttempt();
  assert.equal(advancePractice(attempt, questions), false);
  for (const [index, selected] of [["b"], ["b"], ["c", "e"]].entries()) {
    assert.equal(attempt.position, index);
    assert.equal(recordAnswer(attempt, questions[index], selected), true);
    assert.equal(advancePractice(attempt, questions), true);
  }
  assert.equal(attempt.finished, true);
  assert.equal(advancePractice(attempt, questions), false);
  assert.deepEqual(practiceScore(questions, attempt.answers), {
    total: 2, objectives: { "3.1": { right: 0, count: 1 }, "3.3": { right: 1, count: 1 }, "3.4": { right: 1, count: 1 } }
  });
  assert.deepEqual(createAttempt(), { position: 0, answers: {}, confirmed: [], finished: false });
});


test("the review preserves mistake feedback and a retake or exit starts the sample again", async () => {
  const { renderPractice, handlePractice, resetPractice } = await import("../src/practice-view.ts");
  const catalog = { bank: { ...bank, questions } };
  resetPractice();
  assert.match(renderPractice(catalog), /Question 1 of 3/);
  assert.equal(handlePractice("answer", ["b"], catalog), true);
  assert.match(renderPractice(catalog), /Incorrect selection/);
  assert.match(renderPractice(catalog), /Read the Claude Code documentation/);
  handlePractice("practice-next", "", catalog);
  handlePractice("answer", ["b"], catalog);
  handlePractice("practice-next", "", catalog);
  assert.equal(handlePractice("answer", ["c"], catalog), false);
  assert.doesNotMatch(renderPractice(catalog), /Correct answer|class="feedback"/);
  handlePractice("answer", ["c", "e"], catalog);
  handlePractice("practice-results", "", catalog);
  assert.match(renderPractice(catalog), /Review answers/);
  assert.match(renderPractice(catalog), /Question 1 · <span class="result-label failure">Incorrect/);
  handlePractice("practice-retake", "", catalog);
  assert.match(renderPractice(catalog), /Question 1 of 3/);
  assert.doesNotMatch(renderPractice(catalog), /class="feedback"/);
  handlePractice("answer", ["b"], catalog);
  resetPractice();
  assert.doesNotMatch(renderPractice(catalog), /class="feedback"/);
});

test("practice renders commands, paths, and settings as inline code before and after submission", async () => {
  const { renderPractice, handlePractice, resetPractice } = await import("../src/practice-view.ts");
  const question = bank.questions.find(question => question.id === "q34");
  const catalog = { bank: { ...bank, questions: [question] } };
  resetPractice();

  const prompt = renderPractice(catalog);
  assert.equal([...prompt.matchAll(/<code>\/release-notes<\/code>/g)].length, 2);
  for (const literal of [
    "~/.claude/skills/release-notes/SKILL.md",
    ".claude/skills/release-notes/SKILL.md",
    "CLAUDE.md",
    "user-invocable: false",
    "argument-hint: [version]",
  ]) {
    assert.ok(prompt.includes(`<code>${literal}</code>`), literal);
  }

  handlePractice("answer", ["a", "d"], catalog);
  const feedback = renderPractice(catalog).split('<section class="feedback">')[1];
  assert.ok(feedback.includes("<code>~/.claude/skills/</code> is the personal location"));
  assert.ok(feedback.includes("<code>user-invocable: false</code> hides the skill"));

  resetPractice();
  handlePractice("answer", ["b", "e"], catalog);
  const correctFeedback = renderPractice(catalog).split('<section class="feedback">')[1];
  assert.ok(correctFeedback.includes("<code>$ARGUMENTS</code> is empty"));
});
