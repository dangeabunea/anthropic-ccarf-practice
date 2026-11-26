import type { ChallengeVisit, Debrief } from "./challenge.ts";
import type { Catalog, ReviewThread, Scenario, Step } from "./study.ts";
import { escapeHtml, formatted } from "./markup.ts";
import { challengeHash, type MailboxContext } from "./mailbox-route.ts";
import { domains, retroIcon } from "./navigation.ts";
import { committedFile, sessionView } from "./session-view.ts";

type Character = Catalog["characters"][number];
type PlayableStep = Exclude<Step, { type: "resolution" }>;

export const challengeInboxTitle = "Challenge Inbox";

const focusTarget = 'tabindex="-1" data-challenge-focus';

function action(label: string, id: string, style = "primary", value = "") {
  return `<button type="button" class="button ${style}" data-action="challenge-${id}" value="${escapeHtml(value)}">${escapeHtml(label)}</button>`;
}

function portrait(character: Character) {
  return `<img class="case-portrait" alt="" src="./${escapeHtml(character.portrait)}" width="64" height="64">`;
}

function report(title: string, text: string, focus = true) {
  return `<section class="case-report" ${focus ? focusTarget : ""}><h2>${title}</h2><p>${formatted(text)}</p></section>`;
}

function excerpt(label: string, text: string) {
  return `<figure class="case-excerpt-block"><figcaption>${escapeHtml(label)}</figcaption><pre>${escapeHtml(text)}</pre></figure>`;
}

function stepPrompt(step: PlayableStep, focus = true) {
  return `<h2 ${focus ? focusTarget : ""}>${formatted(step.prompt)}</h2>
    ${step.excerpts?.map(item => excerpt(item.label, item.text)).join("") ?? ""}`;
}

function dialogueLine(character: Character, message: string) {
  return `<div class="case-dialogue-line">${portrait(character)}<div>
    <strong>${escapeHtml(character.name)}</strong><p>${formatted(message)}</p></div></div>`;
}

function reviewThread(review: ReviewThread, replyAuthor: Character) {
  const { file, line, severity, message } = review;
  const payload = { structured_output: { findings: [{ file, line, severity, message }] } };
  return `<section class="case-thread" aria-label="Pull request review">
    <h3>PR #${review.pullRequest} · Files changed</h3>
    <div class="case-file-heading">${escapeHtml(file)}</div>
    <pre class="case-added-line"><span>Line ${line}</span> + ${escapeHtml(review.code)}</pre>
    <div class="case-thread-body"><strong>${escapeHtml(review.bot)}</strong>
      <span class="case-severity">${escapeHtml(severity)}</span><p>${formatted(message)}</p>
      ${dialogueLine(replyAuthor, review.reply.text)}</div>
  </section><details class="case-payload"><summary>Inspect CI response</summary>
    ${excerpt("review.json · excerpt", JSON.stringify(payload, null, 2))}</details>`;
}

function debrief(result: Debrief, scenarioId: string, thread: string, context: MailboxContext) {
  return `<h2 class="case-resolved" ${focusTarget}>Challenge resolved</h2>
    ${thread}
    <p>${formatted(result.consequence)}</p>
    <h3>Debrief</h3><p>${formatted(result.debrief)}</p>
    ${result.mistakes.map(mistake => `<section class="case-mistake"><h3>${formatted(mistake.label)}</h3>
      <p>${formatted(mistake.consequence)}</p><p>${formatted(mistake.mistakeDebrief)}</p></section>`).join("")}
    <div class="case-sources">${result.references.map(ref => `<a class="text-link" href="${escapeHtml(ref.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(ref.label)} ↗</a>`).join("")}</div>
    <div class="actions"><a class="button primary" href="${challengeHash(context)}">Return to ${context.archive ? "Archive" : "inbox"}</a>
      ${action("Replay challenge", "replay", "secondary", scenarioId)}</div>`;
}

export function createChallengeView(catalog: Pick<Catalog, "scenarios" | "characters">, visit: ChallengeVisit) {
  const scenarios = new Map(catalog.scenarios.map(scenario => [scenario.id, scenario]));
  const characters = new Map(catalog.characters.map(character => [character.id, character]));
  const names = new Map(catalog.characters.map(character => [character.id, character.name]));
  function emptyFolder({ domain, archive }: MailboxContext, publishedCount: number) {
    if (!publishedCount && domain) {
      return `<p>No challenges yet for this domain.</p><a href="${challengeHash({ archive })}">Show all domains</a>`;
    }
    if (archive) return "<p>Resolved challenges will appear here.</p>";
    if (!publishedCount) return "<p>No challenges published yet.</p>";
    const cleared = visit.archive.size === scenarios.size ? "Inbox cleared" : `Domain ${domain} cleared`;
    return `<p>${cleared}</p><a href="${challengeHash({ domain, archive: true })}">View Archive</a>`;
  }

  function mailbox(context: MailboxContext, message?: string) {
    const { archive = false, domain } = context;
    const published = catalog.scenarios.filter(scenario => !domain || scenario.domainId === domain);
    const archivedCount = published.filter(scenario => visit.archive.has(scenario.id)).length;
    const entries = published.filter(scenario => visit.archive.has(scenario.id) === archive);
    const folder = archive ? "Archive" : "Inbox";
    return `<header class="screen-header mailbox-heading"><h1>${retroIcon("inbox-tray")}${challengeInboxTitle}</h1></header>
      <section class="case-mailbox" aria-label="Challenge mailbox">
        <div class="case-toolbar">
        <nav class="case-folders" aria-label="Challenge folders">
          <a href="${challengeHash({ domain })}" ${archive ? "" : 'aria-current="page"'}>Inbox <span>${published.length - archivedCount}</span></a>
          <a href="${challengeHash({ domain, archive: true })}" ${archive ? 'aria-current="page"' : ""}>Archive <span>${archivedCount}</span></a>
        </nav>
        <div class="case-filter"><label for="challenge-domain">Domain</label><select id="challenge-domain"><option value="">All domains</option>${domains.map(({ name }, index) =>
          `<option value="${index + 1}"${domain === index + 1 ? " selected" : ""}>Domain ${index + 1} · ${name}</option>`).join("")}</select></div>
        </div>
        ${message ?? `<div class="case-messages" role="region" aria-label="${folder} messages">${entries.map(scenario => {
          const sender = characters.get(scenario.senderId)!;
          return `<a class="case-message" href="${escapeHtml(challengeHash(context, scenario.id))}">
            ${portrait(sender)}<span class="case-preview"><span class="case-sender">${escapeHtml(sender.name)}</span>
            <strong>${escapeHtml(scenario.title)}</strong><span class="case-excerpt">${formatted(scenario.briefing)}</span></span>
            <span class="case-meta"><span>Domain ${scenario.domainId}</span>
            ${visit.read.has(scenario.id) ? "" : '<span class="case-new">New</span>'}</span></a>`;
        }).join("") || `<div class="case-empty">${emptyFolder(context, published.length)}</div>`}</div>`}
      </section>`;
  }

  function readingPane(scenario: Scenario, context: MailboxContext, content: string) {
    const folder = context.archive ? "Archive" : "Inbox";
    return mailbox(context, `<article class="case-reading" aria-labelledby="case-subject">
      <a class="button secondary" href="${challengeHash(context)}">← Back to ${folder}</a>
      <p class="eyebrow">Objective ${scenario.objectiveIds.map(escapeHtml).join(" · ")}</p>
      <h2 id="case-subject" ${focusTarget}>${escapeHtml(scenario.title)}</h2>
      ${content}</article>`);
  }

  function briefing(scenario: Scenario) {
    const sender = characters.get(scenario.senderId)!;
    const teammates = scenario.characterIds.filter(id => id !== scenario.senderId).map(id => characters.get(id)!);
    return `<header class="case-author">${portrait(sender)}<div><p class="case-sender">From</p><strong>${escapeHtml(sender.name)}</strong></div></header>
      <p>${formatted(scenario.briefing)}</p>
      ${scenario.dialogue ? `<div class="case-dialogue">${scenario.dialogue.map(line => dialogueLine(characters.get(line.characterId)!, line.text)).join("")}</div>`
        : teammates.length ? `<div class="case-team">Also involved ${teammates.map(teammate => `<span>${portrait(teammate)}${escapeHtml(teammate.name)}</span>`).join("")}</div>` : ""}
      <div class="actions">${action("Begin investigation", "begin")}</div>`;
  }

  function investigation(attempt: NonNullable<ChallengeVisit["attempt"]>) {
    const { phase, step, message } = attempt;
    if (phase === "finding") {
      return `${report("Evidence", message)}
        <div class="actions">${action("Continue", "continue")}</div>`;
    }
    if (phase === "recovery" && step.type === "decision") {
      const hint = attempt.hinted.has(step.id);
      return `${report("Incorrect", message, !hint)}
        ${hint ? report("Hint", step.hint) : ""}<div class="actions">${action("Try again", "retry")}
        ${hint ? "" : action("Show a hint", "hint", "secondary")}</div>`;
    }
    if (step.type === "resolution") return "";
    if (step.type === "evidence" && step.sceneId === "terminal") {
      return sessionView(attempt.scenario.terminal!, names, attempt.sessionId, attempt.inspectionMode);
    }
    return `${message ? report("Evidence", message) : ""}
      ${stepPrompt(step, !message)}
      <div class="case-options">${step.options.map(option => action(option.label, "choice", "secondary", option.id)).join("")}</div>`;
  }

  function savedDebrief(result: Debrief, id: string, context: MailboxContext) {
    const thread = result.review ? reviewThread(result.review, characters.get(result.review.reply.characterId)!) : "";
    const scenario = scenarios.get(id);
    const file = scenario?.terminal && scenario.steps.some(step => step.type === "evidence" && step.sceneId === "terminal")
      ? committedFile(scenario.terminal) : "";
    return debrief(result, id, thread + file, context);
  }

  function render(id?: string, context: MailboxContext = {}) {
    const scenario = id ? scenarios.get(id) : undefined;
    if (!scenario) {
      return mailbox({ domain: context.domain, archive: id === "archive" });
    }
    const saved = visit.archive.get(scenario.id);
    let attempt = visit.attempt?.scenario.id === scenario.id ? visit.attempt : undefined;
    if (!attempt) {
      if (saved) return readingPane(scenario, context, savedDebrief(saved, scenario.id, context));
      visit.open(scenario);
      attempt = visit.attempt!;
    }
    if (attempt.phase === "briefing") {
      return readingPane(scenario, context, briefing(scenario));
    }
    const content = attempt.step.type === "resolution" && saved
      ? savedDebrief(saved, scenario.id, context) : investigation(attempt);
    return `<div class="case-detail"><a class="text-link case-back" href="${challengeHash(context)}">← ${context.archive ? "Archive" : "Inbox"}</a>
      <header class="screen-header"><p class="eyebrow">Objective ${scenario.objectiveIds.map(escapeHtml).join(" · ")}</p>
      <h1>${escapeHtml(scenario.title)}</h1></header><section class="case-panel">${content}</section></div>`;
  }

  function act(name: string, value: string) {
    switch (name) {
      case "challenge-session": visit.selectSession(value); break;
      case "challenge-inspect": visit.inspect(value); break;
      case "challenge-finish-inspection": visit.finishInspection(); break;
      case "challenge-begin": visit.begin(); break;
      case "challenge-choice": visit.choose(value); break;
      case "challenge-continue": visit.advance(); break;
      case "challenge-retry": visit.retry(); break;
      case "challenge-hint": visit.showHint(); break;
      case "challenge-replay": {
        const scenario = scenarios.get(value);
        if (scenario && visit.archive.has(value)) visit.open(scenario);
        break;
      }
      default: return false;
    }
    return true;
  }

  function leave() {
    visit.leave();
  }

  return { render, act, leave };
}
