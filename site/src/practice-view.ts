import type { Bank, Catalog, Question } from "./study.ts";
import { answerFeedback, correctOptions, isCorrect, practiceScore, recordAnswer } from "./study.ts";
import { advancePractice, createAttempt } from "./practice.ts";
import type { PracticeResultsService } from "./practice-results.ts";
import { escapeHtml, formatted } from "./markup.ts";

let attempt = createAttempt();

export function resetPractice() {
  attempt = createAttempt();
}

function practiceBank(catalog: Catalog, domain: number) {
  return domain === 3 ? catalog.bank : catalog.practiceBanks[domain];
}

export function handlePractice(
  action: string, value: string | string[], catalog: Catalog, domain = 3,
  results?: Pick<PracticeResultsService, "saveCompletedAttempt">,
) {
  const bank = practiceBank(catalog, domain);
  if (!bank?.questions.length) return false;
  const questions = bank.questions;
  if (action === "practice-retake" && attempt.finished) {
    resetPractice();
    return true;
  }
  if (action === "practice-next" || action === "practice-results") return advancePractice(attempt, questions);
  if (action === "answer" && Array.isArray(value) && !attempt.finished) {
    const confirmed = recordAnswer(attempt, questions[attempt.position], value);
    if (confirmed && attempt.position === questions.length - 1 && results) {
      results.saveCompletedAttempt(domain, questions, attempt);
    }
    return confirmed;
  }
  return false;
}

function verdict(correct: boolean) {
  return correct ? '<span class="result-label success">Correct</span>' : '<span class="result-label failure">Incorrect</span>';
}

function explanationLine(line: string) {
  if (line.startsWith("Exam tip:")) {
    return `<aside class="exam-tip" aria-label="Exam tip">
      <div class="exam-tip-title">
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">
          <path fill="#ffda78" d="M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9Z"/>
          <path d="M10 20h4m-3 2h2m-1-5v-6l-2-2m2 2 2-2"/>
        </svg>
        <strong>Exam tip</strong>
      </div>
      <p>${formatted(line.slice("Exam tip:".length).trim())}</p>
    </aside>`;
  }
  return `<p>${formatted(line)}</p>`;
}

function documentation(lines: string[], objectiveUrl?: string) {
  const links = new Map<string, string>();
  for (const line of lines) {
    if (!line.startsWith("Docs:")) continue;
    for (const url of line.match(/https?:\/\/\S+/g) ?? []) links.set(url, url);
  }
  if (objectiveUrl && /^https?:\/\//.test(objectiveUrl) && !links.has(objectiveUrl)) {
    links.set(objectiveUrl, "Read the Claude Code documentation");
  }
  if (!links.size) return "";
  return `<section class="practice-docs">
    <h3><img src="./retro-notebook.png" width="24" height="24" alt="">Docs</h3>
    <ul>${Array.from(links, ([url, label]) =>
      `<li><a href="${escapeHtml(url)}" target="_blank" rel="noopener">${escapeHtml(label)}</a></li>`
    ).join("")}</ul>
  </section>`;
}

function feedback(question: Question, docs?: string) {
  const selected = attempt.answers[question.id];
  const detail = answerFeedback(question, selected);
  const lines = question.explanation.split("\n");
  const explanation = "explanation" in detail
    ? lines.filter(line => !line.startsWith("Docs:") && !line.startsWith("Source:")).map(explanationLine).join("")
    : `${detail.mistakes.map(option => `<p>${formatted(option.why)}</p>`).join("")}
       <h3>${detail.correctAnswers.length === 1 ? "Correct answer" : "Correct answers"}</h3>
       ${detail.correctAnswers.map(option => `<p>${formatted(option.text)}</p>`).join("")}
       ${lines.filter(line => line.startsWith("Exam tip:")).map(explanationLine).join("")}`;
  return `<section class="feedback">
    <h2 tabindex="-1">${verdict(isCorrect(question, selected))}</h2>${explanation}
    ${documentation(lines, docs)}
    ${"explanation" in detail ? lines.filter(line => line.startsWith("Source:")).map(explanationLine).join("") : ""}
  </section>`;
}

function optionList(question: Question, selected: string[], locked: boolean) {
  const expected = correctOptions(question);
  return question.options.map((option, index) => {
    const checked = selected.includes(option.id);
    let result = "";
    if (locked && expected.includes(option.id)) result = "correct";
    else if (locked && checked) result = "incorrect";
    return `<label class="option" data-result="${result}">
      <input type="${expected.length > 1 ? "checkbox" : "radio"}" name="answer" value="${escapeHtml(option.id)}" ${checked ? "checked" : ""}>
      <span class="option-letter" aria-hidden="true">${String.fromCharCode(65 + index)}</span>
      <span>${formatted(option.text)}${result ? `<strong class="answer-result">${result === "correct" ? "Correct answer" : "Incorrect selection"}</strong>` : ""}</span>
    </label>`;
  }).join("");
}

function results(bank: Bank, domain: number) {
  const { total, objectives } = practiceScore(bank.questions, attempt.answers);
  return `<header class="screen-header"><p class="eyebrow">Domain ${domain} · Practice Questions</p><h1>Practice results</h1></header>
    <section class="panel result-panel">
      <div class="score"><strong>${total}<span> / ${bank.questions.length}</span></strong><p>questions correct</p></div>
      <div><h2>Scores by objective</h2><ul class="breakdown">${Object.entries(objectives).map(([id, score]) =>
        `<li><span>${escapeHtml(id)} · ${escapeHtml(bank.taskStatements[id].title)}</span><strong>${score.right}/${score.count}</strong></li>`).join("")}</ul></div>
    </section>
    <div class="actions"><button class="button primary" data-action="practice-retake">Retake ${domain === 3 ? "sample" : "practice"}</button></div>
    <section class="review-section"><h2>Review answers</h2>
      ${bank.questions.map((question, index) => `<details class="panel answer-review">
        <summary>Question ${index + 1} · ${verdict(isCorrect(question, attempt.answers[question.id]))} · Objective ${escapeHtml(question.task)}</summary>
        <p class="review-stem">${formatted(question.stem)}</p>${feedback(question, bank.taskStatements[question.task].docs)}
      </details>`).join("")}
    </section>`;
}

export function renderPractice(catalog: Catalog, domain = 3) {
  const bank = practiceBank(catalog, domain);
  if (!bank?.questions.length) return '<h1>Practice Questions</h1><p>No questions yet.</p>';
  if (attempt.finished) return results(bank, domain);
  const question = bank.questions[attempt.position];
  const selected = attempt.answers[question.id] ?? [];
  const locked = attempt.confirmed.includes(question.id);
  const needed = correctOptions(question).length;
  const finalItem = attempt.position === bank.questions.length - 1;
  return `<header class="screen-header"><p class="eyebrow">Domain ${domain}${domain === 3 ? " · Sample practice" : ""}</p><h1>Practice Questions</h1></header>
    <section class="panel question-panel">
      <div class="question-meta"><p>Question ${attempt.position + 1} of ${bank.questions.length}</p><p>Objective ${escapeHtml(question.task)}</p></div>
      <div class="progress-track" aria-hidden="true"><span style="width:${100 * (attempt.position + 1) / bank.questions.length}%"></span></div>
      <form id="question-form"><fieldset ${locked ? "disabled" : ""}>
        <legend>${formatted(question.stem)}</legend>
        <p class="answer-instruction">${needed === 1 ? "Select one answer." : `Select ${needed} answers. Your final choice reveals the result.`}</p>
        <div class="options">${optionList(question, selected, locked)}</div>
      </fieldset></form>
      ${locked ? `${feedback(question, bank.taskStatements[question.task].docs)}
        <div class="actions quiz-actions"><button class="button primary" data-action="${finalItem ? "practice-results" : "practice-next"}">${finalItem ? "See results" : "Next question"}</button></div>` : ""}
    </section>`;
}

