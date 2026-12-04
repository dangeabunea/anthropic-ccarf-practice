import { compileScenes } from "../scripts/challenge-scenes.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { createChallengeView } from "../src/challenge-view.ts";
import { ChallengeVisit } from "../src/challenge.ts";

async function json(path) {
  return JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"));
}
const scenario = compileScenes(await json("../content/scenarios/works-on-my-machine.json"));
const { characters } = await json("../assets/characters/characters.json");
const catalog = { scenarios: [scenario], characters };
const excerptAt = (step, index) => (step.scene ?? step.sections).filter(section => section.type === "excerpt")[index].excerpt;
const choices = step => step.sections.at(-1).options;

test("support tickets render authored details and require a complete activity entry", async () => {
  const raw = await json("../content/scenarios/incomplete-defect-triage.json");
  const ticket = { key: "BUG-12", title: "Missing <rating>", status: "Open", reporter: "Elena",
    activity: [{ author: "Support", text: "The ticket still reads `Untriaged`." }] };
  raw.steps[0].sections.splice(1, 0, { type: "support-ticket", ticket });
  const view = createChallengeView({ scenarios: [compileScenes(raw)], characters }, new ChallengeVisit());
  view.render(raw.id);
  view.act("challenge-begin", "");
  assert.match(view.render(raw.id), /class="support-ticket"[\s\S]*BUG-12[\s\S]*Missing &lt;rating&gt;[\s\S]*Elena[\s\S]*Support[\s\S]*<code>Untriaged<\/code>/);
  delete ticket.activity[0].author;
  assert.throws(() => compileScenes(raw), /Invalid challenge/);
});

test("ticket attachments open inside the issue and resolve shared files", async () => {
  const raw = await json("../content/scenarios/incomplete-defect-triage.json");
  raw.resources.files.report = { path: "report.txt", text: "Rating < 3" };
  const attachment = { label: "report.txt", fileId: "report", format: "document", collapsible: true };
  const ticket = {
    key: "BUG-13", title: "Check rating", reporter: "Support", status: "Open",
    description: "See report", attachments: [attachment], activity: [{ author: "Leo", text: "Checking" }],
  };
  raw.steps[0].sections.splice(1, 0, { type: "support-ticket", ticket });
  const view = createChallengeView({ scenarios: [compileScenes(raw)], characters }, new ChallengeVisit());
  view.render(raw.id);
  view.act("challenge-begin", "");
  assert.match(view.render(raw.id), /See report.*<h4>Attachments<\/h4>.*<summary>report.txt<\/summary>.*Rating &lt; 3.*<h4>Comments<\/h4>/s);
  assert.match(view.render(raw.id), /<details class="case-document">/);
  attachment.format = "unknown";
  assert.throws(() => compileScenes(raw), /Invalid challenge/);
  attachment.format = "document";
  attachment.fileId = "missing";
  assert.throws(() => compileScenes(raw), /unknown file missing/);
  ticket.attachments = [];
  assert.throws(() => compileScenes(raw), /Invalid challenge/);
});

test("invoice investigation shows the setup and each schema before revealing the next run", async () => {
  const invoice = compileScenes(await json("../content/scenarios/the-date-nobody-printed.json"));
  const view = createChallengeView({ scenarios: [invoice], characters }, new ChallengeVisit());
  const screen = () => view.render(invoice.id);
  const choose = id => view.act("challenge-choice", id);
  screen();
  view.act("challenge-begin", "");
  assert.match(screen(), /Attachments.*QR-1187.txt.*QUAY EQUIPMENT RENTAL.*Comments/s);
  choose("continue");
  assert.match(screen(), /Current prompt.*extract_invoice.*invoice_json.*extract_credit_note.*credit_note_json.*Run the agent/s);
  assert.match(screen(), /case-dialogue-line.*Leo.*Current prompt/s);
  const definitions = excerptAt(invoice.steps.find(step => step.id === "setup"), 1);
  const { tools } = JSON.parse(definitions.text);
  assert.deepEqual(tools.map(tool => tool.name), ["extract_invoice", "extract_credit_note"]);
  for (const [index, field] of ["invoice_json", "credit_note_json"].entries()) {
    const { input_schema } = tools[index];
    assert.deepEqual(input_schema.required, [field]);
    assert.equal(input_schema.properties[field].type, "string");
  }
  assert.match(screen(), /hljs-attr[^>]*>&quot;input_schema&quot;/);
  assert.doesNotMatch(screen(), /Tool calls: 0/);
  choose("run");
  assert.match(screen(), /Tool calls: 0/);
  assert.match(screen(), /case-document" open.*QR-1187.txt.*case-note.*Why did the import stop/s);
  choose("any");
  choose("continue");
  assert.match(screen(), /tool_use.*extract_invoice.*invoice_json.*tool_result.*is_error.*JSON parsing failed/s);
  assert.match(screen(), /case-choice-code[^>]*>.*hljs-attr[^>]*>&quot;required&quot;/s);
  const preview = invoice.steps.find(step => step.id === "output-contract").options.find(option => option.correct).snippet;
  const applied = excerptAt(invoice.steps.find(step => step.id === "run-schema"), 0);
  assert.equal(preview.text, applied.text);
  const updated = JSON.parse(applied.text);
  assert.equal(updated.name, tools[0].name);
  assert.equal(updated.strict, true);
  assert.equal(updated.input_schema.properties.total.type, "number");
  assert.equal(updated.input_schema.properties.invoice_json, undefined);
  choose("strict");
  assert.match(screen(), /required.*due_date.*po_number/s);
  assert.match(screen(), /hljs-attr[^>]*>&quot;due_date&quot;/);
  assert.doesNotMatch(screen(), /2026-11-01/);
  choose("continue");
  assert.match(screen(), /2026-11-01.*required.*How should we record/s);
  choose("nullable");
  assert.doesNotMatch(screen(), /Can a made-up PO/);
  choose("continue");
  assert.match(screen(), /Challenge Resolved.*2026-11-04.*On hold/s);
  assert.match(screen(), /Why it worked.*Can a made-up PO.*purchasing system/s);
});

test("inventory repairs show the question beside the choices and release QA results on request", async () => {
  const inventory = compileScenes(await json("../content/scenarios/nine-days-for-in-stock.json"));
  const view = createChallengeView({ scenarios: [inventory], characters }, new ChallengeVisit());
  const screen = () => view.render(inventory.id);
  const choose = id => view.act("challenge-choice", id);
  screen();
  view.act("challenge-begin", "");
  assert.match(screen(), /Reported by[\s\S]*Mara[\s\S]*<h4>Description<\/h4>[\s\S]*The checkout team[\s\S]*<h4>Comments<\/h4>[\s\S]*<strong>Leo<\/strong>/);
  assert.match(screen(), /High priority[\s\S]*The checkout team[\s\S]*<strong>Leo<\/strong>[\s\S]*<code>check_stock<\/code>[\s\S]*<code>check_availability_for_country<\/code>[\s\S]*<code>create_backorder<\/code>[\s\S]*<strong>Ravi<\/strong>[\s\S]*93 of 300[\s\S]*<\/article>/);
  choose("inspect");
  assert.equal((screen().match(/data-action="challenge-choice"/g) ?? []).length, 2);
  assert.match(screen(), /Compare the inventory tools[\s\S]*Inventory tool registrations[\s\S]*Which change would help Claude choose the right lookup for an unfamiliar question\?<\/h3>\s*<div class="case-options">/);
  assert.match(screen(), /Describe what each tool returns and when Claude should or shouldn’t call it\./);
  choose("rename");
  assert.match(screen(), /Correct[\s\S]*check_stock[\s\S]*check_availability_for_country[\s\S]*Ship to QA and collect results/);
  const preview = inventory.steps.find(step => step.id === "repair-tools").options.find(option => option.correct).snippet.text;
  const handoff = inventory.steps.find(step => step.id === "qa-handoff");
  assert.equal(excerptAt(handoff, 0).text, preview);
  const promptRepair = inventory.steps.find(step => step.id === "repair-prompt");
  assert.equal(excerptAt(promptRepair, 0).text, preview);
  assert.match(preview, /Call this for warehouse tasks[\s\S]*Do not call it for purchase questions/);
  assert.match(preview, /Call this to check whether a buyer can order[\s\S]*Do not call it for a physical shelf count/);

  assert.doesNotMatch(screen(), /10%/);
  choose("ship-to-qa");
  assert.match(screen(), /10%[\s\S]*Tool registrations tested by QA[\s\S]*class="case-dialogue-line"[\s\S]*src="\.\/ravi-base\.png"[\s\S]*<strong>Ravi<\/strong>[\s\S]*<code>check_stock<\/code>[\s\S]*agent prompt[\s\S]*Agent prompt · current inventory routing[\s\S]*<h3[^>]*>[^<]+\?<\/h3>\s*<div class="case-options">/);
  assert.match(screen(), /Replace the vague routing rules with explicit instructions for purchase questions and physical counts\./);
  choose("intent");
  assert.match(screen(), /Ravi’s evaluation.*case-dialogue-line.*ravi-base\.png.*three misses/s);
  assert.match(screen(), /Replacement system prompt[\s\S]*<code>check_availability_for_country<\/code>[\s\S]*<code>check_stock<\/code>[\s\S]*<code>check_availability_for_country<\/code>[\s\S]*<code>create_backorder<\/code>/);
});

test("triage reviews the patch before rerunning and archiving the result", async () => {
  const triage = compileScenes(await json("../content/scenarios/incomplete-defect-triage.json"));
  const visit = new ChallengeVisit();
  const view = createChallengeView({ scenarios: [triage], characters }, visit);
  const screen = () => view.render(triage.id, { domain: 1 });
  const choose = id => view.act("challenge-choice", id);

  screen();
  view.act("challenge-begin", "");
  assert.match(screen(), /<code>fetch_ticket<\/code>[\s\S]*<code>update_ticket_severity<\/code>/);
  choose("run-original");
  assert.match(screen(), /After the first run[\s\S]*DEF-101  Untriaged[\s\S]*DEF-104  Untriaged/);
  assert.doesNotMatch(screen(), /response\.content\[0\]|Corrected triage loop/);
  choose("inspect-early-exit");
  assert.match(screen(), /Inside the agentic loop[\s\S]*hljs-comment[^>]*>\/\/ content\[0\]/);
  assert.equal((screen().match(/<details class="case-choice-code-details">/g) ?? []).length, 3);
  assert.doesNotMatch(screen(), /handleToolCalls/);
  choose("use-stop-reason");
  assert.match(screen(), /case-dialogue-line.*ravi-base\.png.*Ravi.*Rerun after the stop-reason patch/s);
  assert.match(screen(), /Rerun after the stop-reason patch[\s\S]*missing tool_result for u2[\s\S]*triage\.js · Tool handling after the first fix/);
  assert.match(screen(), /Turn 1 · One fetch request\nFetched  DEF-101[^\n]*\n\nTurn 2 · One fetch request\nFetched  DEF-104[^\n]*\n\nTurn 3 · Two severity update requests/);
  assert.match(screen(), /Match each result to its call with <code>tool_use_id<\/code>/);
  assert.equal((screen().match(/<details class="case-choice-code-details">/g) ?? []).length, 2);
  assert.doesNotMatch(screen(), /Corrected triage loop/);
  choose("answer-all");
  assert.match(screen(), /<p>The patched loop now processes every requested tool\.<\/p>[\s\S]*Tool-handling fix[\s\S]*<details[^>]*><summary>Show full code[\s\S]*maxTurns = <span class="hljs-number">10<\/span>[\s\S]*Run triage again/);
  assert.match(screen(), /data-kind="correct"[^>]*><h2>Correct<\/h2>/);
  assert.doesNotMatch(screen(), /both saved as High|How the agentic loop works/);
  assert.equal(visit.archive.size, 0);
  choose("rerun-triage");
  assert.match(screen(), /Both tickets were saved as High[\s\S]*Defect tracker · After the rerun[\s\S]*DEF-101  High[\s\S]*DEF-104  High[\s\S]*<h3>Why it worked<\/h3>[\s\S]*<code>tool_use_id<\/code>[\s\S]*How the agentic loop works/);
  assert.doesNotMatch(screen(), /Application log · Successful rerun|Claude’s summary|Start with the user prompt|async function triage|Show full code/);
  assert.equal(visit.archive.size, 1);
  view.leave();
  assert.match(screen(), /Defect tracker · After the rerun[\s\S]*ravi-base\.png[\s\S]*regression[\s\S]*<h3>Why it worked<\/h3>[\s\S]*How the agentic loop works/);
});

test("a decision renders authored dialogue and excerpts alongside highlighted choice snippets", async () => {
  const raw = await json("../content/scenarios/incomplete-defect-triage.json");
  raw.id = "example-snippets";
  raw.characterIds.push("elena");
  const step = raw.steps.find(step => step.id === "fix-stop");
  const choice = choices(step)[0];
  const previous = raw.steps[0];
  step.sections = [
    { type: "excerpt", excerpt: { label: "Instructions", format: "prose", text: "Use `sample_tool` for <text>." } },
    { type: "dialogue", lines: [{ characterId: "elena", text: "Check `sample_tool` in the source below." }] },
    { type: "excerpt", excerpt: { label: "Source", format: "code", text: "// Example\nif (a < b) return a;" } },
    ...step.sections.slice(-2),
  ];
  choice.label = "Try `runTool`";
  choice.snippet = { text: "// Each call\nreturn '<script>';", collapsible: true };
  const compiled = compileScenes(raw);
  const view = createChallengeView({ scenarios: [compiled], characters }, new ChallengeVisit());
  view.render(compiled.id);
  view.act("challenge-begin", "");
  view.act("challenge-choice", choices(previous)[0].id);
  view.act("challenge-choice", "inspect-early-exit");
  const screen = view.render(compiled.id);
  assert.match(screen, /Use <code>sample_tool<\/code> for &lt;text&gt;/);
  assert.match(screen, /Instructions[\s\S]*src="\.\/elena-base\.png"[\s\S]*<strong>Elena<\/strong><p>Check <code>sample_tool<\/code> in the source below\.<\/p>[\s\S]*<figcaption>Source<\/figcaption>/);
  assert.match(screen, /<span class="hljs-comment">\/\/ Example<\/span>/);
  assert.match(screen, /value="raise-cap">Try <code>runTool<\/code><\/button>\s*<details class="case-choice-code-details">[\s\S]*<summary[^>]*>Code<\/summary>[\s\S]*hljs-comment[^>]*>\/\/ Each call[\s\S]*&lt;script&gt;/);
  assert.doesNotMatch(screen, /<script>/);
  step.sections.unshift({ type: "heading", text: "Repair <routing>" });
  const titled = compileScenes(raw);
  const titledView = createChallengeView({ scenarios: [titled], characters }, new ChallengeVisit());
  titledView.render(titled.id);
  titledView.act("challenge-begin", "");
  titledView.act("challenge-choice", choices(previous)[0].id);
  titledView.act("challenge-choice", "inspect-early-exit");
  assert.match(titledView.render(titled.id), /<h2[^>]*data-challenge-focus[^>]*>Repair &lt;routing&gt;<\/h2>.*Instructions.*<h3>[^<]+<\/h3>\s*<div class="case-options">/s);
  step.sections[0].text = " ";
  assert.throws(() => compileScenes(raw), /must match pattern/);
  step.sections.shift();
  choice.snippet.collapsible = "true";
  assert.throws(() => compileScenes(raw), /must be boolean/);
  choice.snippet.collapsible = true;
  choice.snippet.language = "unknown-language";
  assert.throws(() => compileScenes(raw), /Invalid challenge/);
  choice.snippet = { language: "javascript", text: " " };
  assert.throws(() => compileScenes(raw), /Invalid challenge/);
  choice.snippet = { language: "json", fileId: "missing" };
  assert.throws(() => compileScenes(raw), /unknown file missing/);
});

test("v3 excerpts resolve file references and reject unknown or ambiguous sources", async () => {
  const triage = await json("../content/scenarios/incomplete-defect-triage.json");
  const preview = scenario => excerptAt(scenario.steps.find(step => step.id === "review-tool-fix"), 1);
  delete preview(triage).format;
  delete triage.resources.files[preview(triage).fileId].language;
  const compiled = compileScenes(triage);
  assert.match(preview(compiled).highlightedHtml, /hljs-keyword/);
  assert.equal(preview(compiled).text, triage.resources.files[preview(triage).fileId].text);
  const missing = structuredClone(triage);
  preview(missing).fileId = "unknown";
  assert.throws(() => compileScenes(missing), /unknown file unknown/);
  preview(triage).text = "Ambiguous source";
  assert.throws(() => compileScenes(triage), /Invalid challenge/);
});

test("v3 excerpts validate their content and presentation fields", async () => {
  const triage = await json("../content/scenarios/incomplete-defect-triage.json");
  const resolution = triage.steps.find(step => step.type === "resolution");
  const excerpt = { type: "excerpt", excerpt: { label: "Missing text" } };
  resolution.sections.unshift(excerpt);
  assert.throws(() => compileScenes(triage), /required property 'text'/);
  excerpt.excerpt = { label: "Invalid introduction", text: "Code", intro: false };
  assert.throws(() => compileScenes(triage), /must be string/);
  excerpt.excerpt = { label: "Invalid placement", text: "Code", afterDebrief: true };
  assert.throws(() => compileScenes(triage), /sections\/0/);
});

test("an opened message stays inside its inbox until the learner begins investigating", () => {
  const view = createChallengeView(catalog, new ChallengeVisit());
  const open = () => view.render(scenario.id, { domain: 3 });
  const inbox = view.render();
  const message = open();
  assert.match(message, /class="case-mailbox"[\s\S]*class="case-toolbar"[\s\S]*class="case-reading"/);
  assert.match(message, /<option value="3" selected>/);
  assert.match(message, /href="#challenges\?domain=3">[^<]*Back to Inbox/);
  assert.match(message, /<h2[^>]*>Works on my machine<\/h2>/);
  for (const reference of ["cart-api", "tests/total.test.ts", "src/total.ts"]) {
    assert.ok(message.includes(`<code>${reference}</code>`), reference);
    assert.ok(inbox.includes(reference), reference);
    assert.ok(!inbox.includes(`<code>${reference}</code>`), reference);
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

test("the Harbor Mobile case replays the context repair before asking about routing", async () => {
  const support = compileScenes(await json("../content/scenarios/you-said-thursday.json"));
  const visit = new ChallengeVisit();
  const view = createChallengeView({ scenarios: [support], characters }, visit);
  const screen = () => view.render(support.id);
  const choose = id => view.act("challenge-choice", id);

  screen();
  view.act("challenge-begin", "");
  const transcript = screen();
  assert.match(transcript, /Can you refund the \$43\.20 charge.*Can you remind me how much the charge was/s);
  choose("inspect-reset");
  const comparison = screen();
  assert.match(comparison, /<h2[^>]*>Keep exact facts after compaction<\/h2>/);
  assert.match(comparison, /class="case-note"[^>]*>.*Missing from Casey’s active context/s);
  for (const turn of [24, 25, 26]) {
    const line = transcript.match(new RegExp("\\[" + turn + "\\][^\\n]+"))[0];
    assert.ok(comparison.includes(line), line);
  }
  choose("case-facts");
  const rebuiltPrompt = screen();
  assert.match(rebuiltPrompt, /<h2[^>]*data-challenge-focus[^>]*>Helpbox now restores the refund details<\/h2>/);
  assert.match(rebuiltPrompt, /The Helpbox team reruns Jamie’s chat.*First request after compaction.*SYSTEM PROMPT.*&quot;amountCents&quot;: 4320.*SESSION HISTORY.*Run the context replay/s);
  assert.doesNotMatch(rebuiltPrompt, /case-report|Helpbox replay log|Current routing rules|Which rule should replace/);
  choose("run-context-replay");
  const replayResult = screen();
  assert.match(replayResult, /<h2[^>]*data-challenge-focus[^>]*>Casey gives the original refund amount and promised date<\/h2>/);
  assert.match(replayResult, /<details class="case-document" open><summary>Helpbox replay log · after compaction<\/summary><pre[^>]*>/);
  assert.match(replayResult, /Loaded refund RF-731.*Jamie: When will I hear back.*Casey: Your \$43\.20 refund request is still under review\..*You’ll hear back by Thursday, March 14\./s);
  assert.match(replayResult, /PASS  Refund amount: expected \$43\.20 · reply \$43\.20/);
  assert.match(replayResult, /PASS  Update date: expected Thursday, March 14 · reply Thursday, March 14/);
  assert.doesNotMatch(replayResult, /case-report|Which rule should replace/);
  choose("continue-to-routing");
  const qa = screen();
  assert.match(qa, /<h2[^>]*>Choose when to hand off or verify an account<\/h2>/);
  assert.doesNotMatch(qa, /Jamie/);
  assert.equal((qa.match(/Expected:/g) ?? []).length, 4);
  assert.equal((qa.match(/<strong>Actual:<\/strong>/g) ?? []).length, 4);
  assert.match(qa, /<strong>When:<\/strong>.*<strong>Expected:<\/strong>.*<strong>Actual:<\/strong>.*Which rule should replace/s);
  choose("explicit-criteria");
  assert.match(screen(), /Correct.*<summary>routing\.md · revised instructions<\/summary>.*# Harbor Mobile Helpbox routing.*## Transfer immediately.*Run the routing replay/s);
  assert.doesNotMatch(screen(), /All four routing checks pass/);
  choose("run-replay");
  assert.match(screen(), /Challenge Resolved.*All four routing checks pass/s);
  assert.equal(visit.archive.size, 1);
});

test("Elena’s CI review connects command and schema decisions to an archived inline thread", async () => {
  const review = compileScenes(await json("../content/scenarios/buried-in-the-build-log.json"));
  const visit = new ChallengeVisit();
  const view = createChallengeView({ scenarios: [scenario, review], characters }, visit);
  const screen = () => view.render(review.id);
  const choose = id => view.act("challenge-choice", id);
  assert.match(view.render(), /Elena/);
  assert.match(screen(), /Files changed/);
  view.act("challenge-begin", "");
  assert.match(screen(), /qualifiesForFreeShipping/);
  assert.match(screen(), /class="diff-added"/);
  assert.match(screen(), /hljs-keyword">return/);
  assert.match(screen(), /class="diff-removed"/);
  choose("open-build");
  assert.match(screen(), /Step 1\/4/);
  assert.match(screen(), />Step 4<\/button>/);
  assert.match(screen(), /npm ci/);
  assert.match(screen(), /src\/shipping.ts:42/);
  assert.doesNotMatch(screen(), /pr-review\.yaml|Discuss the finding/);
  choose("checkout-tests");
  assert.match(screen(), /data-kind="evidence"[^>]*><h2>Evidence<\/h2>/);
  assert.match(screen(), /These tests exercised/);
  assert.doesNotMatch(screen(), /pr-review\.yaml/);
  choose("review-step");
  assert.match(screen(), /pr-review\.yaml/);
  assert.match(screen(), /hljs-attr">run:/);
  assert.match(screen(), /pr.diff/);
  choose("found-review");
  assert.match(screen(), /case-dialogue-line/);
  assert.match(screen(), /<strong>Leo<\/strong>/);
  assert.match(screen(), /<strong>Elena<\/strong>/);
  assert.doesNotMatch(screen(), /case-report/);
  choose("continue-discussion");
  choose("try-json");
  assert.match(screen(), /data-kind="correct"[^>]*><h2>Correct<\/h2>/);
  assert.match(screen(), /&quot;result&quot;/);
  assert.match(screen(), /hljs-string[^>]*>.*Review this diff/);
  choose("prompt-only");
  assert.match(screen(), /data-kind="incorrect"[^>]*><h2>Incorrect<\/h2>/);
  view.act("challenge-hint", "");
  assert.match(screen(), /Hint/);
  view.act("challenge-retry", "");
  choose("pass-schema");
  assert.equal(visit.archive.size, 0);
  assert.match(screen(), /Select 2 fields/);
  assert.equal(screen().match(/type="checkbox"/g).length, 6);
  visit.selectFields(["line", "severity", "message"]);
  view.act("challenge-retry", "");
  visit.selectFields(["file", "line"]);
  assert.match(screen(), /Challenge Resolved.*Evidence.*Why it worked.*Review your choices.*References/s);
  assert.doesNotMatch(screen(), /data-kind="correct"/);
  assert.match(screen(), /Files changed/);
  assert.match(screen(), /hljs-keyword">return<\/span> subtotalCents &gt; <span class="hljs-number">5000/);
  assert.match(screen(), /hljs-attr">&quot;structured_output&quot;/);
  assert.match(screen(), /Claude Bot/);
  assert.match(screen(), /5000.*false/);
  assert.equal(visit.archive.get(review.id).mistakes.length, 2);
  view.leave();
  assert.match(view.render("archive"), /Claude Code Review/);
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
  assert.match(open(), /Share the test convention/);
  assert.doesNotMatch(open(), /data-kind="hint"/);
  view.act("challenge-continue", "");
  view.act("challenge-choice", "personal-copy");
  assert.doesNotMatch(open(), /data-kind="hint"/);
  view.act("challenge-hint", "");
  assert.match(open(), /data-kind="hint"[\s\S]*Compare the paths/);
  view.act("challenge-retry", "");
  view.act("challenge-choice", "project-instructions");
  assert.match(open(), /A user-level file follows one developer across projects/);
  view.leave();
  assert.doesNotMatch(view.render(), /Works on my machine/);
  assert.match(view.render("archive"), /Works on my machine/);
  assert.match(open(), /Replay challenge/);
  view.act("challenge-replay", scenario.id);
  assert.match(open(), /Begin investigation/);
  view.leave();
  assert.match(open(), /A user-level file follows one developer across projects/);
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
  check(/Challenge Resolved/);
  view.leave();
  check(/Replay challenge/);
});

test("a requested hint stays with the decision evidence on retry and clears on a new attempt", async () => {
  const triage = compileScenes(await json("../content/scenarios/incomplete-defect-triage.json"));
  const view = createChallengeView({ ...catalog, scenarios: [triage] }, new ChallengeVisit());
  const screen = () => view.render(triage.id);
  screen();
  view.act("challenge-begin", "");
  view.act("challenge-choice", "run-original");
  if (screen().includes('data-action="challenge-continue"')) view.act("challenge-continue", "");
  view.act("challenge-choice", "inspect-early-exit");
  if (screen().includes('data-action="challenge-continue"')) view.act("challenge-continue", "");
  const active = screen();
  assert.match(active, /case-decision-evidence/);
  assert.doesNotMatch(active, /data-kind="hint"/);
  view.act("challenge-choice", "raise-cap");
  view.act("challenge-hint", "");
  assert.match(screen(), /data-kind="hint"/);
  view.act("challenge-retry", "");
  assert.match(screen(), /case-decision-evidence[\s\S]*data-kind="hint"[\s\S]*value="raise-cap"/);
  view.act("challenge-choice", "use-stop-reason");
  assert.doesNotMatch(screen(), /data-kind="hint"/);
  view.leave();
  assert.doesNotMatch(screen(), /data-kind="hint"/);
});
