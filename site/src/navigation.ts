import { escapeHtml } from "./markup.ts";
import { site } from "./site.ts";
import { challengeHash, readMailboxContext } from "./mailbox-route.ts";
import type { Catalog } from "./study.ts";

export const domains = [
  { name: "Agentic Architecture &amp; Orchestration", icon: "orchestration" },
  { name: "Tool Design &amp; MCP Integration", icon: "integration" },
  { name: "Claude Code Configuration &amp; Workflows", icon: "terminal" },
  { name: "Prompt Engineering &amp; Structured Output", icon: "structured-output" },
  { name: "Context Management &amp; Reliability", icon: "context" },
];

export function initialHash(hash: string, navigationType?: string) {
  const legacy = /^#domain\/([1-5])\/inbox$/.exec(hash);
  if (legacy) return challengeHash({ domain: Number(legacy[1]) });
  if (navigationType === "reload" && hash.startsWith("#challenges/")) {
    return challengeHash({ domain: readMailboxContext(hash.split("?")[1] ?? "").domain });
  }
  return hash;
}

export function aboutPage() {
  const author = escapeHtml(site.author);
  return `<article class="about-page">
    <header class="about-intro">
      <div class="about-portrait"><img src="./about-me-flannel-green-v3.png" alt="Pixel-art portrait of ${author} in his green flannel shirt" width="1254" height="1254"></div>
      <div class="about-bio">
        <h1>About me</h1>
        <p>I’m ${author}, a Java tech lead and software architect with 15 years in enterprise software. Most of that time I’ve worked in complex, regulated domains, on large systems that have grown over many years.</p>
        <p>That background shapes how I use AI. In a large legacy codebase, a fast change is easy to make and hard to undo when it’s wrong. Claude Code can speed a team up a lot, but only if the work around it stays disciplined. That means understanding the system before changing it, planning a change before any code is written, and keeping architectural decisions reversible. I try to bring software craftsmanship and architectural thinking into how teams work with AI, so they move faster without piling up technical debt.</p>
      </div>
    </header>
    <section class="about-section about-story">
      <h2><img class="retro-icon" src="./lightbulb-still.svg" alt="" width="32" height="32">Why I built this site</h2>
      <p>When I studied for the CCAR-F exam, I found plenty to read but very little to practice with. Most of the practice questions I did find were easy. On the real exam, several answers looked right, and I had to think hard about which one fit the situation.</p>
      <p>So I built the practice I wished I’d had.</p>
      <ul>
        <li><strong>Questions at exam difficulty.</strong> Each one gives you several plausible answers, and you have to judge which fits best.</li>
        <li><strong>Scenarios from real projects.</strong> Questions are set in the kind of situations enterprise teams actually run into with Claude.</li>
        <li><strong>Feedback on every answer.</strong> You see the best answer and get feedback on the choice you made. That’s where most of the learning happens.</li>
      </ul>
      <a class="button primary" href="https://www.dangeabunea.com/blog">Read my blog</a>
    </section>
    <section class="about-section">
      <h2>${retroIcon("notebook")}The experience behind the lessons</h2>
      <p>I’m an iSAQB Certified Professional for Software Architecture (CPSA-F) and a Claude Certified Architect – Foundations (CCAR-F). I’m also a top-rated Pluralsight author, with more than 70,000 students and a 4.7 average rating.</p>
      <p>My latest course, <a href="https://www.pluralsight.com/courses/claude-certified-architect-foundations-code-configuration-workflows">Claude Certified Architect – Foundations: Claude Code Configuration and Workflows</a>, covers Domain 3 of the exam in depth. It works well alongside the practice questions here.</p>
    </section>
  </article>`;
}

export function retroIcon(name: string) {
  return `<img class="retro-icon" src="./retro-${name}.png" alt="" width="32" height="32">`;
}

const freeCoverage = "Practice questions are available for all five domains.";

function teamInvitation({ scenarios, characters }: Pick<Catalog, "scenarios" | "characters">) {
  if (!scenarios.length) return "<h2>Team challenges</h2><p>No challenges yet.</p>";

  return `<h2>Lend the team a hand</h2>
    <p>Claude puts the same test in two different folders. A code review catches a bug that gets buried in the build log. Pick a case from your inbox, piece together what happened, and see how your fix plays out.</p>
    <ul class="home-team" aria-label="Meet your teammates">${characters.map(person => `<li>
      <img class="case-portrait" src="./${escapeHtml(person.portrait)}" alt="" width="48" height="48">
      <div><strong>${escapeHtml(person.name)}</strong>${person.role ? ` <small>${escapeHtml(person.role)}</small>` : ""}
        ${person.intro ? `<p>${escapeHtml(person.intro)}</p>` : ""}</div>
    </li>`).join("")}</ul>
    <a class="button primary" href="#challenges">Play a challenge →</a>`;
}

export function homePage({ scenarios, characters, practiceBanks }: Pick<Catalog, "scenarios" | "characters" | "practiceBanks">) {
  const questionCount = Object.values(practiceBanks).reduce((total, bank) => total + (bank?.questions.length ?? 0), 0);
  const challengeCount = scenarios.length;
  const challengeNote = challengeCount
    ? ` · ${challengeCount} hands-on challenge${challengeCount === 1 ? "" : "s"} to test your judgment and spot gaps in your exam prep`
    : "";
  return `<section class="home-hero">
    <header><p class="eyebrow">Unofficial CCAR-F practice · Not affiliated with Anthropic</p>
      <h1>Practice the decisions the CCAR-F exam actually tests<span>.</span></h1>
      <p class="intro">Scenario-based questions with no giveaway answers, plus hands-on challenges where you investigate a broken Claude Code setup and choose the fix.</p>
      <div class="hero-actions"><a class="button primary" href="#challenges">Play a challenge →</a><a class="button primary" href="#practice">Try practice questions →</a></div>
      <p class="terms">Free · No account · Runs in your browser · Reasoning after every answer</p>
    </header>
    <aside class="exam-map"><h2>Choose a domain to practice</h2>
      <p class="terms">${questionCount} free practice questions${challengeNote}</p><ol>
      ${domains.map(({ name, icon }, index) => `<li><a href="#domain/${index + 1}">${retroIcon(icon)}<span><small class="badge badge-secondary">Domain ${index + 1}</small>${name}</span><span aria-hidden="true">→</span></a></li>`).join("")}
    </ol><div class="map-links"><a href="#challenges">Explore challenges →</a><a href="#exam">Exam overview</a></div></aside></section>
    <section class="why-practice" aria-labelledby="why-practice"><h2 id="why-practice">Why practice here</h2>
      <div>${[
        ["benefit-answer.svg", "No giveaway answers",
          "Every option is plausible and built around a realistic team situation. You can’t score by picking the longest answer or spotting the odd one out, only by understanding how Claude Code behaves.",
          "confidence that a correct answer means you really know it, and the habit of weighing trade-offs that the exam rewards."],
        ["benefit-terminal.svg", "Real situations, not trivia",
          "In each challenge, a teammate’s message lands in your inbox. You choose where to look for evidence, such as a terminal session or a CI log, decide on a fix, and see how it plays out.",
          "hands-on practice applying concepts the way you would at work, so they are easier to recall under exam pressure."],
        ["benefit-lightbulb.svg", "Learn from every answer",
          "After every question, you see why your choice works or falls short, which answer is correct, and a source to read further. At the end, your score is broken down by exam objective.",
          "a clear picture of which topics you have covered and which to review next."],
      ].map(([icon, title, text, gain]) => `<article class="benefit">
        <div class="benefit-art"><img src="./${icon}" alt="" width="96" height="96"></div>
        <h3>${title}</h3><p>${text}</p><p class="benefit-gain"><strong>You get:</strong> ${gain}</p></article>`).join("")}</div></section>
    <h2 class="section-title">Try one now</h2>
    <section class="study-previews" aria-label="Try a practice question or a team challenge">
      <article class="study-preview">
        <h2>Try the practice questions</h2>
        <p>Practice across all five domains with realistic scenarios that reflect how the exam tests you.</p>
        <ul class="practice-benefits">
          <li><strong>Written to match exam difficulty.</strong> Each question gives you a realistic architecture problem with answer choices that all look reasonable, so you have to work out which one fits best and why.</li>
          <li><strong>Feedback on every answer.</strong> After each question you see the right answer and get feedback on your choice. A wrong answer still teaches you something.</li>
          <li><strong>A score for each exam topic.</strong> At the end you get your results broken down by exam objective. You’ll see which topics you’ve got down and which ones to review next, so your prep time goes where it counts.</li>
        </ul>
        <a class="button primary" href="#practice">Start practicing →</a></article>
      <article class="study-preview home-challenges">${teamInvitation({ scenarios, characters })}</article>
    </section>`;
}

export function examPage() {
  const { examGuide } = site;
  return `<header class="screen-header"><p class="eyebrow">${escapeHtml(site.exam)}</p><h1>CCAR-F overview</h1>
    <p>Aligned with the ${escapeHtml(examGuide.effective)} edition. <a href="${escapeHtml(examGuide.url)}">Official exam guide v${escapeHtml(examGuide.version)} (PDF)</a></p></header>
    <p>${freeCoverage}</p><ul class="islands">${domains.map(({ name, icon }, index) => {
      return `<li><a class="island" href="#domain/${index + 1}">${retroIcon(icon)}<small>Domain ${index + 1}</small><strong>${name}</strong><span>Open domain →</span></a></li>`;
    }).join("")}</ul>`;
}

export function domainPage(questions: number, challenges: number, domain = 3) {
  const practiceHref = domain === 3 ? "#practice" : `#practice/${domain}`;
  return `<header class="screen-header"><p class="eyebrow">CCAR-F / Domain ${domain}</p><h1>${domains[domain - 1].name}</h1>
    <p>${challenges} challenge${challenges === 1 ? "" : "s"} · ${questions} practice questions</p></header>
    <section aria-label="Study activities" class="activity-list">
      <article><div><h2>Practice Questions</h2><p>${questions ? "Answer exam-style questions and review the reasoning after each submission." : "No questions yet."}</p></div>${questions ? `<a class="button primary" href="${practiceHref}">Start practice →</a>` : ""}</article>
      <article><div><h2>${retroIcon("challenge")}Challenges</h2><p>${challenges ? "Open a message from the team, investigate the evidence, and choose a fix." : "No challenges published for this domain yet. Browse other domains in the inbox."}</p></div><a class="button secondary" href="${challengeHash({ domain })}">Open inbox →</a></article>
    </section>`;
}
