import { reviewPayload } from "./study.ts";
import type { Catalog, Excerpt, Fix, ReviewThread, SupportTicket, InspectionMode } from "./study.ts";
import type { Section, SectionPayload } from "./challenge-scene.ts";
import { escapeHtml, formatted } from "./markup.ts";
import { committedFile, sessionView } from "./session-view.ts";

type Character = Catalog["characters"][number];
type Context = {
  characters?: ReadonlyMap<string, Character>;
  names?: Map<string, string>;
  sessionId?: string;
  inspectionMode?: InspectionMode;
};

export const focusTarget = 'tabindex="-1" data-challenge-focus';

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

export function portrait(character: Character) {
  return `<img class="case-portrait" alt="" src="./${escapeHtml(character.portrait)}" width="64" height="64">`;
}

const reportTitles = { evidence: "Evidence", correct: "Correct", incorrect: "Incorrect", hint: "Hint" };

function report(kind: keyof typeof reportTitles, text?: string, focus = true, level: 2 | 3 = 2) {
  return `<section class="case-report" data-kind="${kind}" ${focus ? focusTarget : ""}><h${level}>${reportTitles[kind]}</h${level}>${text ? `<p>${formatted(text)}</p>` : ""}</section>`;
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

export function renderQaCase({ heading, when, expected, actual }: Section<"qa-case">) {
  function row(label: string, value: string) {
    return `<div><dt><strong>${label}:</strong></dt><dd>${formatted(value)}</dd></div>`;
  }
  return `<div class="case-qa">${heading ? `<h3>${formatted(heading)}</h3>` : ""}
    <dl>${row("When", when)}${row("Expected", expected)}${actual === undefined ? "" : row("Actual", actual)}</dl></div>`;
}

function heading({ text, level = 2, focus }: Section<"heading" | "question">, resolved = false) {
  return `<h${level}${resolved ? ' class="case-resolved"' : ""}${focus ? " " + focusTarget : ""}>${formatted(text)}</h${level}>`;
}

function endingBanner({ artwork, scenarioId }: Section<"ending-banner">) {
  const panel = artwork?.panels[scenarioId];
  const title = heading({ type: "heading", text: "Challenge Resolved", focus: true }, true);
  if (!artwork || !panel) return title;

  const [x, y, width, height] = panel;
  const style = `--ending-ratio:${width}/${height};--ending-width:${100 * artwork.width / width}%;--ending-x:${-100 * x / artwork.width}%;--ending-y:${-100 * y / artwork.height}%;`;
  return `<div class="case-ending-art" style="${style}">${title}<img src="./${escapeHtml(artwork.file)}" alt="" width="${artwork.width}" height="${artwork.height}"></div>`;
}

const renderers: { [K in keyof SectionPayload]: (section: Section<K>, context: Context) => string } = {
  heading: section => heading(section, section.resolved),
  text: ({ text, heading }) => `${heading ? `<h3>${formatted(heading)}</h3>` : ""}<p>${formatted(text)}</p>`,
  question: section => heading(section),
  dialogue: ({ lines }, { characters }) =>
    `<div class="case-dialogue">${lines.map(line => dialogueLine(characters!.get(line.characterId)!, line.text)).join("")}</div>`,
  excerpt: ({ excerpt }) => renderExcerpt(excerpt),
  "support-ticket": ({ ticket }) => supportTicket(ticket),
  "qa-case": renderQaCase,
  terminal: ({ terminal }, { names, sessionId, inspectionMode }) => sessionView(terminal, names!, sessionId!, inspectionMode!),
  choices: ({ options }) => `<div class="case-options">${options.map(choice).join("")}</div>`,
  "field-selection": ({ fields, requiredFields }) => `<form data-challenge-fields><fieldset><legend>Select ${requiredFields.length} fields</legend>
    ${fields.map(field => `<label><input type="checkbox" name="field" value="${escapeHtml(field)}"> ${escapeHtml(field)}</label>`).join("")}
    </fieldset><button class="button primary">Apply schema and run review</button></form>`,
  "pull-request-review": ({ review }, { characters }) => reviewThread(review, characters!.get(review.reply.characterId)!),
  "commit-preview": ({ commit }) => committedFile(commit),
  "ending-banner": endingBanner,
  outcome: ({ text = "", correct }) => correct ? report("correct", text, false) : `<p>${formatted(text)}</p>`,
  "mistake-review": ({ mistakes = [] }) => mistakes.map(mistake => `<section class="case-mistake"><h4>${formatted(mistake.label)}</h4>
    <p>${formatted(mistake.consequence)}</p><p>${formatted(mistake.mistakeDebrief)}</p></section>`).join(""),
  references: ({ references }) => `<div class="case-sources">${references.map(ref =>
    `<a class="text-link" href="${escapeHtml(ref.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(ref.label)} &#8599;</a>`).join("")}</div>`,
  feedback: ({ kind, text, focus, level }) => report(kind, text, Boolean(focus), level),
  actions: ({ actions }) => `<div class="actions">${actions.map(item => "href" in item
    ? `<a class="button primary" href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a>`
    : action(item.label, item.id, item.style, item.value)).join("")}</div>`,
  sender: ({ characterId }, { characters }) => {
    const sender = characters!.get(characterId)!;
    return `<header class="case-author">${portrait(sender)}<div><p class="case-sender">From</p><strong>${escapeHtml(sender.name)}</strong></div></header>`;
  },
  cast: ({ characterIds }, { characters }) => characterIds.length ? `<div class="case-team">Also involved ${characterIds.map(id => {
    const character = characters!.get(id)!;
    return `<span>${portrait(character)}${escapeHtml(character.name)}</span>`;
  }).join("")}</div>` : "",
  "evidence-group": ({ sections, focus }, context) =>
    `<div class="case-decision-evidence"${focus ? " " + focusTarget : ""}>${renderScene(sections, context)}</div>`,
};

function renderSection<K extends keyof SectionPayload>(section: Section<K>, context: Context) {
  return renderers[section.type](section, context);
}

export function renderScene(sections: readonly Section[], context: Context = {}): string {
  return sections.map(section => renderSection(section, context)).join("\n");
}
