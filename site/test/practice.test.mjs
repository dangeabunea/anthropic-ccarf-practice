import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { createAttempt, advancePractice } from "../src/practice.ts";
import { recordAnswer, practiceScore } from "../src/study.ts";

const bank = JSON.parse(await readFile(new URL("../../v1.1-nov2026/practice-questions/domain3-questions.json", import.meta.url)));
const questions = ["q01", "q09", "q28"].map(id => bank.questions.find(question => question.id === id));

test("only the final confirmed answer saves, before results and once per completed run", async () => {
  const { handlePractice, resetPractice } = await import("../src/practice-view.ts");
  const catalog = { bank: { ...bank, questions } };
  const saved = [];
  const store = { saveCompletedAttempt(domain, items, attempt) {
    saved.push({ domain, items, attempt: structuredClone(attempt) });
    return { success: true };
  } };
  const act = (action, value = "") => handlePractice(action, value, catalog, 3, store);
  resetPractice();
  for (const answer of [["b"], ["b"]]) {
    act("answer", answer);
    act("practice-next");
  }
  act("answer", ["c"]);
  assert.equal(saved.length, 0);
  act("answer", ["c", "e"]);
  assert.equal(saved.length, 1);
  assert.equal(saved[0].domain, 3);
  assert.deepEqual(saved[0].items, questions);
  assert.equal(saved[0].attempt.finished, false);
  assert.deepEqual(saved[0].attempt.answers.q28, ["c", "e"]);
  act("answer", ["c", "e"]);
  act("practice-results");
  act("practice-retake");
  act("answer", ["b"]);
  resetPractice();
  assert.equal(saved.length, 1);
});

test("a single formatted exam tip appears after either outcome and in review", async () => {
  const { renderPractice, handlePractice, resetPractice } = await import("../src/practice-view.ts");
  const question = { ...bank.questions.find(q => q.id === "q34"),
    explanation: "Explanation\nExam tip: Check `tools` & permissions.\nSource: Guide" };
  const catalog = { bank: { ...bank, questions: [question] } };
  for (const answer of [["a", "d"], ["b", "e"]]) {
    resetPractice();
    assert.doesNotMatch(renderPractice(catalog), /exam-tip/);
    handlePractice("answer", answer, catalog);
    for (const screen of ["feedback", "review"]) {
      if (screen === "review") handlePractice("practice-results", "", catalog);
      const html = renderPractice(catalog);
      assert.equal(html.match(/class="exam-tip"/g)?.length, 1);
      assert.match(html, /Check <code>tools<\/code> &amp; permissions\./);
      assert.doesNotMatch(html, /Exam tip:/);
    }
  }
});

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
  assert.match(prompt, /<code>\/release-notes<\/code>/);
  for (const literal of [
    "~/.claude/skills/release-notes/SKILL.md",
    ".claude/skills/release-notes/SKILL.md",
    "CLAUDE.md",
    "user-invocable: false",
    "argument-hint: &quot;[version]&quot;",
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

test("each documentation URL opens separately in feedback and results", async () => {
  const { renderPractice, handlePractice, resetPractice } = await import("../src/practice-view.ts");
  const question = { ...bank.questions.find(q => q.id === "q34"),
    explanation: "Docs: https://example.org/a?x=1&y=2 https://example.org/b#section" };
  const catalog = { bank: { ...bank, questions: [question] } };
  resetPractice();
  handlePractice("answer", ["b", "e"], catalog);
  for (const screen of ["feedback", "results"]) {
    if (screen === "results") handlePractice("practice-results", "", catalog);
    const html = renderPractice(catalog);
    assert.match(html, /class="practice-docs"[\s\S]*retro-notebook.png[\s\S]*<ul>/);
    assert.equal(html.match(/<li><a href="https:\/\/example.org/g)?.length, 2);
    for (const url of ["https://example.org/a?x=1&amp;y=2", "https://example.org/b#section"]) {
      assert.ok(html.includes(`<a href="${url}" target="_blank" rel="noopener">${url}</a>`), screen);
    }
  }
});

test("misses share the Docs list, deduplicate objective links and omit empty sections", async () => {
  const { renderPractice, handlePractice, resetPractice } = await import("../src/practice-view.ts");
  const question = { ...bank.questions.find(q => q.id === "q34") };
  const objective = { docs: "https://example.org/guide" };
  const catalog = { bank: { ...bank, questions: [question], taskStatements: { [question.task]: objective } } };
  question.explanation = "Docs: https://example.org/topic https://example.org/guide";
  resetPractice();
  handlePractice("answer", ["a", "d"], catalog);
  const html = renderPractice(catalog);
  assert.equal(html.match(/href="https:\/\/example.org\/guide"/g)?.length, 1);
  assert.ok(html.includes('href="https://example.org/topic"'));
  delete objective.docs;
  question.explanation = "No documentation.";
  assert.doesNotMatch(renderPractice(catalog), /class="practice-docs"/);
});
