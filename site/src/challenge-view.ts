import type { ChallengeVisit, Debrief } from "./challenge.ts";
import type { Catalog, Scenario, Step } from "./study.ts";
import { escapeHtml } from "./markup.ts";
import { challengeHash, type MailboxContext } from "./mailbox-route.ts";
import { domains, retroIcon } from "./navigation.ts";
import { focusTarget, portrait, renderScene } from "./challenge-sections.ts";
import type { Section } from "./challenge-scene.ts";

export const challengeInboxTitle = "Challenge Inbox";

function excerpts(items: Extract<Step, { type: "resolution" }>["excerpts"] = []): Section[] {
  return items.map(excerpt => ({ type: "excerpt", excerpt }));
}

function legacyStep(step: Exclude<Step, { type: "resolution" }>): Section[] {
  if (step.type === "evidence" && step.sceneId === "terminal") return [{ type: "terminal", terminal: step }];

  const content: Section[] = [];
  if (step.context) content.push({ type: "text", text: step.context });
  const control: Section = { type: "choices", options: step.options };
  if (step.type === "evidence") {
    if (step.ticket) content.push({ type: "support-ticket", ticket: step.ticket });
    if (step.dialogue) content.push({ type: "dialogue", lines: step.dialogue });
    return [{ type: "heading", text: step.prompt }, ...content, ...excerpts(step.excerpts), control];
  }
  if (step.title) content.unshift({ type: "heading", text: step.title });
  content.push(...(step.sections ?? excerpts(step.excerpts)));
  content.push({ type: "question", text: step.prompt });
  content.push(step.fields
    ? { type: "field-selection", fields: step.fields, requiredFields: step.requiredFields! }
    : control);
  return content;
}

function positionStep(sections: Section[], decision: boolean, focus: boolean, hint?: string): Section[] {
  const [first, ...rest] = sections;
  if (!decision) return first.type === "heading" ? [{ ...first, focus }, ...rest] : sections;
  const title = first.type === "heading" ? first : undefined;
  const body = title ? rest : sections;
  const questionAt = body.findIndex(section => section.type === "question");
  const evidence = body.slice(0, questionAt);
  const question = body[questionAt] as Section<"question">;
  const positioned: Section[] = title ? [{ ...title, focus }] : [];
  if (evidence.length) positioned.push({ type: "evidence-group", sections: evidence, focus: focus && !title });
  if (hint) positioned.push({ type: "feedback", kind: "hint", text: hint, level: title ? 3 : 2 });
  positioned.push({ ...question, level: title ? 3 : 2, focus: focus && !title && !evidence.length });
  return [...positioned, ...body.slice(questionAt + 1)];
}

export function createChallengeView(catalog: Pick<Catalog, "scenarios" | "characters" | "endingArtwork">, visit: ChallengeVisit) {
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
    const content: Section[] = scenario.briefingScene ?? [
      { type: "text", text: scenario.briefing },
      ...(scenario.dialogue ? [{ type: "dialogue" as const, lines: scenario.dialogue }] : []),
    ];
    return renderScene([
      { type: "sender", characterId: scenario.senderId },
      ...content,
      ...(content.some(section => section.type === "dialogue") ? [] : [{
        type: "cast" as const, characterIds: scenario.characterIds.filter(id => id !== scenario.senderId),
      }]),
      { type: "actions", actions: [{ label: "Begin investigation", id: "begin" }] },
    ], { characters });
  }

  function investigation(attempt: NonNullable<ChallengeVisit["attempt"]>) {
    const { phase, step, feedback } = attempt;
    const sections: Section[] = [];
    if (feedback && phase !== "recovery") sections.push({ type: "feedback", ...feedback, focus: true });
    if (phase === "finding") {
      sections.push({ type: "actions", actions: [{ label: "Continue", id: "continue" }] });
    } else if (phase === "recovery" && step.type === "decision") {
      const hint = attempt.hinted.has(step.id);
      sections.push({ type: "feedback", kind: "incorrect", text: feedback?.text, focus: !hint });
      if (hint) sections.push({ type: "feedback", kind: "hint", text: step.hint, focus: true });
      sections.push({ type: "actions", actions: [
        { label: "Try again", id: "retry" },
        ...(hint ? [] : [{ label: "Show a hint", id: "hint", style: "secondary" }]),
      ] });
    } else if (step.type !== "resolution") {
      const hint = step.type === "decision" && attempt.hinted.has(step.id) ? step.hint : undefined;
      sections.push(...positionStep(step.scene ?? legacyStep(step), step.type === "decision", !feedback, hint));
      if (step.type === "evidence" && step.sceneId === "terminal") {
        sections.push({ type: "actions", actions: [{ id: "finish-inspection", label: "Choose a fix" }] });
      }
    }
    return renderScene(sections, { characters, names, sessionId: attempt.sessionId, inspectionMode: attempt.inspectionMode });
  }

  function savedDebrief(result: Debrief, id: string, context: MailboxContext) {
    const body: Section[] = result.scene?.filter(section =>
      section.type !== "outcome" && section.type !== "mistake-review" && section.type !== "references") ?? [
      ...(result.review ? [{ type: "pull-request-review" as const, review: result.review }] : []),
      ...(result.commit ? [{ type: "commit-preview" as const, commit: result.commit }] : []),
      ...excerpts(result.excerpts?.filter(item => !item.afterDebrief)),
      { type: "text", heading: "Debrief", text: result.debrief },
      ...excerpts(result.excerpts?.filter(item => item.afterDebrief)),
    ];
    const debriefAt = body.findIndex(section => section.type === "text" && section.heading === "Debrief");
    const evidence = debriefAt < 0 ? body : body.slice(0, debriefAt);
    const debrief = debriefAt < 0 ? [] : body.slice(debriefAt).map((section, index) =>
      index === 0 && section.type === "text" ? { ...section, heading: "Why it worked" } : section);
    return `<div class="case-resolution">${renderScene([
      { type: "ending-banner", artwork: catalog.endingArtwork, scenarioId: id },
      { type: "outcome", text: result.consequence },
      ...(evidence.length ? [{ type: "heading" as const, text: "Evidence", level: 3 as const }, ...evidence] : []),
      ...debrief,
      ...(result.mistakes.length ? [
        { type: "heading" as const, text: "Review your choices", level: 3 as const },
        { type: "mistake-review" as const, mistakes: result.mistakes },
      ] : []),
      ...(result.references.length ? [
        { type: "heading" as const, text: "References", level: 3 as const },
        { type: "references" as const, references: result.references },
      ] : []),
      { type: "actions", actions: [
        { label: context.archive ? "Return to Archive" : "Return to Inbox", href: challengeHash(context) },
        { label: "Replay challenge", id: "replay", style: "secondary", value: id },
      ] },
    ], { characters })}</div>`;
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

  return { render, act, leave, selectFields: (fields: string[]) => visit.selectFields(fields) };
}
