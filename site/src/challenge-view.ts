import type { ChallengeVisit, Debrief } from "./challenge.ts";
import { reviewPayload } from "./study.ts";
import type { Catalog, DialogueLine, Excerpt, Fix, ReviewThread, Scenario, Step, SupportTicket } from "./study.ts";
import { escapeHtml, formatted } from "./markup.ts";
import { challengeHash, type MailboxContext } from "./mailbox-route.ts";
import { domains, retroIcon } from "./navigation.ts";
import { committedFile, sessionView } from "./session-view.ts";

type Character = Catalog["characters"][number];
type PlayableStep = Exclude<Step, { type: "resolution" } | { sceneId: "terminal" }>;

export const challengeInboxTitle = "Challenge Inbox";

const focusTarget = 'tabindex="-1" data-challenge-focus';

function action(label: string, id: string, style = "primary", value = "") {
  return `<button type="button" class="button ${style}" data-action="challenge-${id}" value="${escapeHtml(value)}">${escapeHtml(label)}</button>`;
}

function choice(option: Pick<Fix, "id" | "label" | "snippet">) {
  const { id, label, snippet } = option;
  const text = formatted(label);
  const code = snippet ? `<code class="case-choice-code">${snippet.highlightedHtml ?? escapeHtml(snippet.text)}</code>` : "";
  const content = snippet && !snippet.collapsible ? `<span>${text}</span>${code}` : text;
  const button = `<button type="button" class="button secondary" data-action="challenge-choice" value="${escapeHtml(id)}">${content}</button>`;
  if (!snippet?.collapsible) return button;
  const summaryLabel = escapeHtml(`Code for ${label.replace(/`([^`]+)`/g, "$1")}`);
  return `<div class="case-choice-with-preview">${button}
    <details class="case-choice-code-details"><summary aria-label="${summaryLabel}">Code</summary>${code}</details></div>`;
}

function portrait(character: Character) {
  return `<img class="case-portrait" alt="" src="./${escapeHtml(character.portrait)}" width="64" height="64">`;
}

const reportTitles = { evidence: "Evidence", correct: "Correct", incorrect: "Incorrect", hint: "Hint" };

function report(kind: keyof typeof reportTitles, text?: string, focus = true) {
  return `<section class="case-report" data-kind="${kind}" ${focus ? focusTarget : ""}><h2>${reportTitles[kind]}</h2>${text ? `<p>${formatted(text)}</p>` : ""}</section>`;
}

function excerptContent({ format, text, highlightedHtml, highlightedLines }: Excerpt) {
  if (format === "diff") return text.split("\n").map((line, index) => {
    const style = line.startsWith("+") ? "diff-added" : line.startsWith("-") ? "diff-removed" : "diff-context";
    return `<span class="${style}">${highlightedLines?.[index] ?? escapeHtml(line)}</span>`;
  }).join("\n");
  if (format) return `<code class="case-source-code">${highlightedHtml ?? escapeHtml(text)}</code>`;
  return escapeHtml(text);
}

function excerpt(item: Excerpt) {
  const label = escapeHtml(item.label);
  if (item.format === "document") {
    return `<details class="case-document"${item.collapsible ? "" : " open"}><summary>${label}</summary><pre tabindex="0">${escapeHtml(item.text)}</pre></details>`;
  }
  if (item.format === "prose") {
    const body = `<p>${formatted(item.text)}</p>`;
    return item.collapsible
      ? `<details class="case-note"><summary>${label}</summary>${body}</details>`
      : `<aside class="case-note"><strong><span aria-hidden="true">ⓘ</span> ${label}</strong>${body}</aside>`;
  }
  const content = excerptContent(item);
  return item.collapsible
    ? `<details class="case-excerpt-block case-log"><summary>${label}</summary><pre tabindex="0">${content}</pre></details>`
    : `<figure class="case-excerpt-block"><figcaption>${label}</figcaption><pre>${content}</pre></figure>`;
}

function renderExcerpt(item: Excerpt) {
  const intro = item.intro ? `<p>${formatted(item.intro)}</p>` : "";
  return intro + excerpt(item);
}

function renderExcerpts(excerpts: Excerpt[] = []) {
  return excerpts.map(renderExcerpt).join("");
}

function supportTicket(ticket: SupportTicket) {
  return `<article class="support-ticket" aria-label="Support ticket">
    <header><span>Support ticket · ${escapeHtml(ticket.key)}</span><strong>${escapeHtml(ticket.status)}</strong></header>
    <section class="ticket-body"><h3>${escapeHtml(ticket.title)}</h3>
      <dl><div><dt>Reported by</dt><dd>${escapeHtml(ticket.reporter)}</dd></div>
      ${ticket.priority ? `<div><dt>Priority</dt><dd>${escapeHtml(ticket.priority)} priority</dd></div>` : ""}</dl>
      ${ticket.description ? `<h4>Description</h4><p>${formatted(ticket.description)}</p>` : ""}
      ${ticket.attachments?.length ? `<section><h4>Attachments</h4>${renderExcerpts(ticket.attachments)}</section>` : ""}
    </section>
    <section class="ticket-comments"><h4>Comments</h4><ol>${ticket.activity.map(entry =>
      `<li><strong>${escapeHtml(entry.author)}</strong><p>${formatted(entry.text)}</p></li>`).join("")}</ol></section>
  </article>`;
}

function dialogueLine(character: Character, message: string) {
  return `<div class="case-dialogue-line">${portrait(character)}<div>
    <strong>${escapeHtml(character.name)}</strong><p>${formatted(message)}</p></div></div>`;
}

function reviewThread(review: ReviewThread, replyAuthor: Character) {
  const { file, line, severity, message } = review;
  return `<section class="case-thread" aria-label="Pull request review">
    <h3>PR #${review.pullRequest} · Files changed</h3>
    <div class="case-file-heading">${escapeHtml(file)}</div>
    <pre class="case-added-line"><span>Line ${line}</span> + ${review.highlightedCode ?? escapeHtml(review.code)}</pre>
    <div class="case-thread-body"><strong>${escapeHtml(review.bot)}</strong>
      <span class="case-severity">${escapeHtml(severity)}</span><p>${formatted(message)}</p>
      ${dialogueLine(replyAuthor, review.reply.text)}</div>
  </section><details class="case-payload"><summary>Inspect CI response</summary>
    ${excerpt({ label: "review.json · excerpt", format: "json", text: reviewPayload(review), highlightedHtml: review.highlightedPayload })}</details>`;
}

function debrief(result: Debrief, scenarioId: string, thread: string, context: MailboxContext, correct: boolean) {
  return `<h2 class="case-resolved" ${focusTarget}>Challenge resolved</h2>
    ${thread}
    ${correct ? report("correct", result.consequence, false) : `<p>${formatted(result.consequence)}</p>`}
    ${renderExcerpts(result.excerpts?.filter(item => !item.afterDebrief))}
    <h3>Debrief</h3><p>${formatted(result.debrief)}</p>
    ${renderExcerpts(result.excerpts?.filter(item => item.afterDebrief))}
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

  function renderDialogue(lines: DialogueLine[]) {
    return `<div class="case-dialogue">${lines.map(line => dialogueLine(characters.get(line.characterId)!, line.text)).join("")}</div>`;
  }

  function stepPrompt(step: PlayableStep, focus = true) {
    const ticket = step.type === "evidence" && step.ticket ? supportTicket(step.ticket) : "";
    const sections = step.type === "decision" && step.sections
      ? step.sections.map(section => section.type === "dialogue"
        ? renderDialogue(section.lines) : renderExcerpt(section.excerpt)).join("")
      : renderExcerpts(step.excerpts);
    const dialogue = step.type === "evidence" && step.dialogue ? renderDialogue(step.dialogue) : "";
    const evidence = (step.context ? `<p>${formatted(step.context)}</p>` : "") + ticket + dialogue + sections;
    if (step.type === "evidence") return `<h2 ${focus ? focusTarget : ""}>${formatted(step.prompt)}</h2>${evidence}`;

    const title = step.title ? `<h2 ${focus ? focusTarget : ""}>${formatted(step.title)}</h2>` : "";
    const focusBody = focus && !title ? focusTarget : "";
    const questionTag = title ? "h3" : "h2";
    const body = evidence ? `<div class="case-decision-evidence" ${focusBody}>${evidence}</div>` : "";
    return `${title}${body}<${questionTag}${!body && focusBody ? " " + focusBody : ""}>${formatted(step.prompt)}</${questionTag}>`;
  }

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
            <strong>${escapeHtml(scenario.title)}</strong><span class="case-excerpt">${escapeHtml(scenario.briefing.replace(/`([^`]+)`/g, "$1"))}</span></span>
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
      ${scenario.dialogue ? renderDialogue(scenario.dialogue)
        : teammates.length ? `<div class="case-team">Also involved ${teammates.map(teammate => `<span>${portrait(teammate)}${escapeHtml(teammate.name)}</span>`).join("")}</div>` : ""}
      <div class="actions">${action("Begin investigation", "begin")}</div>`;
  }

  function investigation(attempt: NonNullable<ChallengeVisit["attempt"]>) {
    const { phase, step, feedback } = attempt;
    if (phase === "finding") {
      return `${feedback ? report(feedback.kind, feedback.text) : ""}
        <div class="actions">${action("Continue", "continue")}</div>`;
    }
    if (phase === "recovery" && step.type === "decision") {
      const hint = attempt.hinted.has(step.id);
      return `${report("incorrect", feedback?.text, !hint)}
        ${hint ? report("hint", step.hint) : ""}<div class="actions">${action("Try again", "retry")}
        ${hint ? "" : action("Show a hint", "hint", "secondary")}</div>`;
    }
    if (step.type === "resolution") return "";
    if (step.type === "evidence" && step.sceneId === "terminal") {
      return sessionView(step, names, attempt.sessionId, attempt.inspectionMode);
    }
    const confirmation = feedback ? report(feedback.kind, feedback.text) : "";
    const prompt = stepPrompt(step, !feedback);
    if (step.type === "decision" && step.fields) {
      return `${confirmation}${prompt}<form data-challenge-fields><fieldset><legend>Select ${step.requiredFields!.length} fields</legend>
        ${step.fields.map(field => `<label><input type="checkbox" name="field" value="${escapeHtml(field)}"> ${escapeHtml(field)}</label>`).join("")}
        </fieldset><button class="button primary">Apply schema and run review</button></form>`;
    }
    return `${confirmation}
      ${prompt}
      <div class="case-options">${step.options.map(choice).join("")}</div>`;
  }

  function savedDebrief(result: Debrief, id: string, context: MailboxContext, correct = false) {
    const thread = result.review ? reviewThread(result.review, characters.get(result.review.reply.characterId)!) : "";
    const file = result.commit ? committedFile(result.commit) : "";
    return debrief(result, id, thread + file, context, correct);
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
      ? savedDebrief(saved, scenario.id, context, attempt.feedback?.kind === "correct") : investigation(attempt);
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

  return { render, act, leave, selectFields: (fields: string[]) => visit.selectFields(fields) };
}
