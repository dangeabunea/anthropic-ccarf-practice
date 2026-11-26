import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { createChallengeView } from "../src/challenge-view.ts";
import { ChallengeVisit } from "../src/challenge.ts";

async function json(path) {
  return JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"));
}
const scenario = await json("../content/scenarios/works-on-my-machine.json");
const { characters } = await json("../assets/characters/characters.json");
const catalog = { scenarios: [scenario], characters };

test("an opened message stays inside its inbox until the learner begins investigating", () => {
  const view = createChallengeView(catalog, new ChallengeVisit());
  const open = () => view.render(scenario.id, { domain: 3 });
  const inbox = view.render();
  const message = open();
  assert.match(message, /class="case-mailbox"[\s\S]*class="case-toolbar"[\s\S]*class="case-reading"/);
  assert.match(message, /<option value="3" selected>/);
  assert.match(message, /href="#challenges\?domain=3">[^<]*Back to Inbox/);
  assert.match(message, /<h2[^>]*>Works on my machine<\/h2>/);
  for (const reference of ["cart-api", "total()", "tests/total.test.ts", "src/total.ts"]) {
    assert.ok(message.includes(`<code>${reference}</code>`), reference);
    assert.ok(inbox.includes(`<code>${reference}</code>`), reference);
  }
  assert.match(message, /Begin investigation/);
  assert.doesNotMatch(message, /class="case-detail"|aria-label="Inbox messages"/);

  view.act("challenge-begin", "");
  assert.match(open(), /class="case-detail"/);
  assert.doesNotMatch(open(), /class="case-mailbox"|Begin investigation/);
});

test("one mailbox filters both folders and preserves the source of a case", () => {
  const other = { ...scenario, id: "other-case", title: "Another case", domainId: 2 };
  const visit = new ChallengeVisit();
  const view = createChallengeView({ scenarios: [scenario, other], characters }, visit);
  const filtered = () => view.render(undefined, { domain: 2 });
  assert.match(view.render(), /<h1><img[^>]+src="\.\/retro-inbox-tray\.png" alt=""[^>]*>Challenge Inbox<\/h1>/);
  assert.match(view.render(), /Inbox <span>2</);
  assert.match(filtered(), /Inbox <span>1</);
  assert.match(filtered(), /Domain 2/);
  assert.doesNotMatch(filtered(), /Works on my machine/);
  assert.match(filtered(), /href="#challenges\/other-case\?domain=2"/);
  assert.match(view.render(undefined, { domain: 1 }), /No challenges yet for this domain/);
  assert.match(view.render("archive", { domain: 2 }), /Resolved challenges will appear here/);
  function solve(id) {
    view.render(id);
    view.act("challenge-begin", "");
    view.act("challenge-finish-inspection", "");
    view.act("challenge-continue", "");
    view.act("challenge-choice", "project-instructions");
    view.leave();
  }
  solve(other.id);
  assert.match(filtered(), /Domain 2 cleared/);
  assert.match(filtered(), /href="#challenges\/archive\?domain=2">View Archive/);
  assert.match(view.render("archive", { domain: 2 }), /other-case\?domain=2&amp;from=archive/);
  const archivedCase = () => view.render(other.id, { domain: 2, archive: true });
  assert.match(archivedCase(), /class="case-mailbox"[\s\S]*class="case-reading"/);
  assert.match(archivedCase(), /href="#challenges\/archive\?domain=2">[^<]*Back to Archive/);
  assert.match(archivedCase(), /href="#challenges\/archive\?domain=2">Return to Archive/);
  view.act("challenge-replay", other.id);
  assert.match(archivedCase(), /class="case-mailbox"[\s\S]*Begin investigation/);
  assert.match(archivedCase(), /href="#challenges\/archive\?domain=2">[^<]*Back to Archive/);
  solve(other.id);
  assert.equal(visit.archive.size, 1);
  solve(scenario.id);
  assert.match(view.render(), /Inbox cleared/);
  assert.match(view.render(undefined, { domain: 1 }), /No challenges yet for this domain/);
  assert.doesNotMatch(createChallengeView({ scenarios: [], characters }, new ChallengeVisit()).render(), /Inbox cleared/);
});

test("Elena’s CI review connects command and schema decisions to an archived inline thread", async () => {
  const review = await json("../content/scenarios/buried-in-the-build-log.json");
  const visit = new ChallengeVisit();
  const view = createChallengeView({ scenarios: [scenario, review], characters }, visit);
  const screen = () => view.render(review.id);
  const choose = id => view.act("challenge-choice", id);
  assert.match(view.render(), /Elena/);
  assert.match(screen(), /looks legit/);
  view.act("challenge-begin", "");
  assert.match(screen(), /Run 801/);
  assert.match(screen(), /Run 802/);
  choose("try-json");
  view.act("challenge-continue", "");
  assert.match(screen(), /&quot;result&quot;/);
  choose("prompt-only");
  view.act("challenge-hint", "");
  assert.match(screen(), /Hint/);
  view.act("challenge-retry", "");
  choose("pass-schema");
  assert.equal(visit.archive.size, 0);
  view.act("challenge-continue", "");
  assert.match(screen(), /review.schema.json/);
  choose("optional-line");
  view.act("challenge-retry", "");
  choose("require-fields");
  assert.match(screen(), /Files changed/);
  assert.match(screen(), /return subtotalCents &gt; 5000/);
  assert.match(screen(), /ci-review bot/);
  assert.match(screen(), /5000.*false/);
  assert.equal(visit.archive.get(review.id).mistakes.length, 2);
  view.leave();
  assert.match(view.render("archive"), /Buried in the build log/);
  assert.match(screen(), /Files changed/);
  view.act("challenge-replay", review.id);
  assert.match(screen(), /Begin investigation/);
});

test("opening, solving and replaying a message preserve its read and archived presentations", () => {
  const view = createChallengeView(catalog, new ChallengeVisit());
  const open = () => view.render(scenario.id);
  assert.match(view.render(), />New</);
  assert.match(open(), /Begin investigation/);
  view.leave();
  assert.doesNotMatch(view.render(), />New</);
  open();
  view.act("challenge-begin", "");
  view.act("challenge-finish-inspection", "");
  assert.doesNotMatch(open(), /Where should the team maintain/);
  view.act("challenge-continue", "");
  view.act("challenge-choice", "personal-copy");
  assert.doesNotMatch(open(), /Which location will/);
  view.act("challenge-hint", "");
  assert.match(open(), /Which location will/);
  view.act("challenge-retry", "");
  view.act("challenge-choice", "project-instructions");
  assert.match(open(), /Copying Mara’s instructions helped Leo/);
  view.leave();
  assert.doesNotMatch(view.render(), /Works on my machine/);
  assert.match(view.render("archive"), /Works on my machine/);
  assert.match(open(), /Replay challenge/);
  view.act("challenge-replay", scenario.id);
  assert.match(open(), /Begin investigation/);
  view.leave();
  assert.match(open(), /Copying Mara’s instructions helped Leo/);
});

test("challenges advance through their existing actions without step browsing", () => {
  const view = createChallengeView(catalog, new ChallengeVisit());
  const screen = () => view.render(scenario.id);
  const check = pattern => {
    const html = screen();
    assert.match(html, pattern);
    assert.doesNotMatch(html, /aria-label="Scenario steps"|data-action="challenge-(previous|next|resume)"/);
  };

  check(/Begin investigation/);
  view.act("challenge-begin", "");
  check(/\/context/);
  view.act("challenge-finish-inspection", "");

  check(/project-instructions/);
  view.act("challenge-choice", "personal-copy");
  check(/Try again/);
  view.act("challenge-retry", "");
  view.act("challenge-choice", "project-instructions");
  check(/Challenge resolved/);
  view.leave();
  check(/Replay challenge/);
});
