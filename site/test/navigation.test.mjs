import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { homePage as renderHome, examPage, domainPage } from "../src/navigation.ts";
import { site } from "../src/site.ts";

function content(path) {
  return JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
}
const { scenarioIds } = content("../content/prototype.json");
const scenarios = scenarioIds.map(id => content(`../content/scenarios/${id}.json`));
const { characters } = content("../assets/characters/characters.json");
const practiceBanks = Object.fromEntries([1, 2, 3, 4, 5].map(domain => [domain, { questions: Array(12) }]));
const homePage = () => renderHome({ scenarios, characters, practiceBanks });

test("the About me page introduces Dan and uses illustrated headings for his story and certifications", async () => {
  const { aboutPage } = await import("../src/navigation.ts");
  const page = aboutPage();
  assert.ok(page.includes(site.author));
  assert.match(page, /CCAR-F/);
  assert.match(page, /15 years in enterprise software/);
  assert.match(page, /src="\.\/about-me-flannel-green-v3.png"[^>]*alt="[^"]*Dan Geabunea[^"]*"/);
  assert.match(page, /href="https:\/\/www\.dangeabunea\.com\/blog">Read my blog<\/a>/);
  const sections = [...page.matchAll(/<section\b[^>]*>([\s\S]*?)<\/section>/g)].map(match => match[1]);
  assert.equal(sections.length, 2);
  assert.match(sections[0], /<h2><img[^>]+src="\.\/lightbulb-still\.svg" alt=""[^>]*>Why I built this site<\/h2>/);
  assert.match(sections[1], /<h2><img[^>]+src="\.\/retro-notebook\.png" alt=""[^>]*>The experience behind the lessons<\/h2>[\s\S]*iSAQB/);
  assert.ok(sections[1].includes('href="https://www.pluralsight.com/courses/claude-certified-architect-foundations-code-configuration-workflows"'));
});

test("the unofficial landing page leads with student benefit and offers the exam overview", () => {
  const hero = homePage().match(/<section class="home-hero">[\s\S]*?<\/section>/)[0];
  assert.match(hero, /Unofficial CCAR-F practice/i);
  assert.match(hero, /not affiliated with Anthropic/i);
  assert.doesNotMatch(homePage(), new RegExp(site.author));
  assert.match(homePage(), /href="#exam"/);
});

test("the hero offers challenges and practice questions as equal main actions with no-friction facts", () => {
  const actions = homePage().match(/<div class="hero-actions">[\s\S]*?<\/div>/)[0];
  assert.deepEqual([...actions.matchAll(/<a class="button primary" href="([^"]+)">([^<]+)<\/a>/g)].map(m => [m[1], m[2]]),
    [["#challenges", "Play a challenge →"], ["#practice", "Try practice questions →"]]);
  assert.match(homePage(), /Free · No account · Runs in your browser · Reasoning after every answer/);
});

test("the home page explains why to practice here without unverifiable claims", () => {
  const page = homePage();
  const cards = [...page.matchAll(/<article class="benefit">([\s\S]*?)<\/article>/g)].map(match => match[1]);
  assert.deepEqual(cards.map(card => card.match(/<h3>([^<]+)<\/h3>/)?.[1]),
    ["No giveaway answers", "Real situations, not trivia", "Learn from every answer"]);
  assert.deepEqual(cards.map(card => card.match(/<img src="\.\/([^"]+)" alt=""/)?.[1]),
    ["benefit-answer.svg", "benefit-terminal.svg", "benefit-lightbulb.svg"]);
  for (const card of cards) {
    assert.match(card, /<\/h3><p>[^<]+<\/p><p class="benefit-gain"><strong>You get:<\/strong> [^<]+<\/p>/);
  }
  assert.doesNotMatch(page, /pass rate|guarantee|\d+\s*min\b|progress is saved|harder than the (real )?exam|\d[\d,]* (students|learners)/i);
});

test("the footer includes copyright, an independence disclosure, and trademark attribution", () => {
  assert.ok(site.disclosure.startsWith(`© 2026 ${site.author} · `));
  assert.match(site.disclosure, /not real exam questions/);
  assert.match(site.disclosure, /Not affiliated with or endorsed by Anthropic/);
  assert.match(site.disclosure, /Claude and Anthropic are trademarks of Anthropic/);
});

test("the homepage links to practice and the challenge inbox without listing individual cases", () => {
  const page = homePage();
  assert.match(page, /href="#practice"/);
  assert.match(page, /href="#challenges"/);
  assert.doesNotMatch(page, /href="#challenges\//);
});

test("the home page reports published question and challenge counts in the exam map", () => {
  assert.ok(homePage().includes("60 free practice questions · 6 hands-on challenges to test your judgment and spot gaps in your exam prep"));
  const smallerCatalog = { characters, practiceBanks: { 3: practiceBanks[3] } };
  assert.match(renderHome({ ...smallerCatalog, scenarios: scenarios.slice(0, 1) }), /12 free practice questions · 1 hands-on challenge to/);
  assert.match(renderHome({ ...smallerCatalog, scenarios: [] }), /12 free practice questions<\/p>/);
});

test("the challenge invitation introduces the active team and leads to the inbox", () => {
  const card = page => page.match(/<article class="study-preview home-challenges">([\s\S]*?)<\/article>/)[1];
  const invitation = card(homePage());
  assert.match(invitation, /<h2>Lend the team a hand<\/h2>/);
  assert.match(invitation, /class="button primary" href="#challenges">Play a challenge/);
  for (const member of characters) {
    assert.ok(invitation.includes(`<strong>${member.name}</strong>`));
    assert.ok(invitation.includes(member.role));
    assert.ok(invitation.includes(member.intro));
    assert.ok(invitation.includes(member.portrait));
  }
  const empty = card(renderHome({ scenarios: [], characters, practiceBanks }));
  assert.match(empty, /No challenges yet/);
  assert.doesNotMatch(empty, /Play a challenge|case-portrait/);
});

test("all five domains can be opened from the exam map and overview", () => {
  for (const page of [homePage(), examPage()]) {
    assert.deepEqual([...page.matchAll(/href="#domain\/(\d)"/g)].map(match => match[1]), ["1", "2", "3", "4", "5"]);
  }
});

test("the exam and activity sections render the new decorative icons", () => {
  const icons = page => [...page.matchAll(/<img class="retro-icon" src="\.\/retro-([a-z-]+)\.png" alt=""/g)]
    .map(match => match[1]);
  const domains = ["orchestration", "integration", "terminal", "structured-output", "context"];

  assert.deepEqual(icons(homePage()), domains);
  assert.deepEqual(icons(examPage()), domains);
  assert.deepEqual(icons(domainPage(10, 1)), ["challenge"]);
});

test("a domain without published content offers a filtered inbox and no quiz launch", () => {
  const page = domainPage(0, 0, 2);
  assert.match(page, /Tool Design/);
  assert.match(page, /No questions yet/);
  assert.match(page, /href="#challenges\?domain=2"/);
  assert.doesNotMatch(page, /href="#practice"/);
});

test("each additional domain launches a quiz scoped to that domain", () => {
  for (const domain of [1, 2, 4, 5]) {
    assert.ok(domainPage(10, 0, domain).includes(`href="#practice/${domain}"`));
  }
});

test("the exam overview links to the November 2026 v1.1 guide and defers the Expansion Pack", () => {
  const page = examPage();
  assert.match(page, /November 2026/);
  assert.match(page, /href="https:\/\/cc\.sj-cdn\.net\/instructor\/[^"]+\/1794946250\/Claude_Certified_Architect_-_Foundations_Exam_Guide\.pdf"[^>]*>Official exam guide v1\.1 \(PDF\)<\/a>/);
  assert.doesNotMatch(page, /href="#challenges|Expansion Pack|€14\.99|Exam Simulator|User Prep Report|Additional Challenges/);
});

test("the home page does not show the Expansion Pack", () => {
  assert.doesNotMatch(homePage(), /Expansion Pack|€14\.99|Exam Simulator|Unavailable/);
});

test("the prototype domain offers the two independent activities with publication counts", () => {
  const page = domainPage(3, 1);
  assert.match(page, /1 challenge · 3 practice questions/);
  assert.deepEqual([...page.matchAll(/href="([^"]+)"/g)].map(match => match[1]), ["#practice", "#challenges?domain=3"]);
});

test("reloading any challenge screen reopens the fresh inbox while a direct incident link opens its briefing", async () => {
  const { initialHash } = await import("../src/navigation.ts");
  assert.equal(initialHash("#domain/4/inbox"), "#challenges?domain=4");
  assert.equal(initialHash("#challenges/works-on-my-machine?domain=3&from=archive", "reload"), "#challenges?domain=3");
  assert.equal(initialHash("#challenges/works-on-my-machine", "reload"), "#challenges");
  assert.equal(initialHash("#challenges/archive", "reload"), "#challenges");
  assert.equal(initialHash("#challenges/works-on-my-machine", "navigate"), "#challenges/works-on-my-machine");
  assert.equal(initialHash("#practice", "reload"), "#practice");
});
