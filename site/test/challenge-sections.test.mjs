import test from "node:test";
import assert from "node:assert/strict";
import { renderScene } from "../src/challenge-sections.ts";

test("the scene walks mixed and repeated sections in author order", () => {
  const html = renderScene([
    { type: "heading", text: "Routing QA" },
    { type: "qa-case", when: "A buyer asks for stock", expected: "Look up availability", actual: "<script>" },
    { type: "text", text: "Compare this with staff access" },
    { type: "qa-case", when: "Staff ask for a shelf count", expected: "`check_stock`" },
    { type: "question", text: "What should change?" },
  ]);
  assert.match(html, /Routing QA[\s\S]*Look up availability[\s\S]*Compare this[\s\S]*shelf count[\s\S]*What should change/);
  assert.equal((html.match(/<dt><strong>When:<\/strong><\/dt>/g) ?? []).length, 2);
  assert.equal((html.match(/<dt><strong>Expected:<\/strong><\/dt>/g) ?? []).length, 2);
  assert.equal((html.match(/<dt><strong>Actual:<\/strong><\/dt>/g) ?? []).length, 1);
  assert.match(html, /&lt;script&gt;/);
  assert.match(html, /<code>check_stock<\/code>/);
});
test("rich evidence sections retain their shared markup and source ordering", () => {
  const author = { id: "sam", name: "Sam", portrait: "sam.png" };
  const characters = new Map([["sam", author]]);
  const html = renderScene([
    { type: "sender", characterId: "sam" },
    { type: "cast", characterIds: ["sam"] },
    { type: "dialogue", lines: [{ characterId: "sam", text: "Read the packet." }] },
    { type: "support-ticket", ticket: {
      key: "BUG-3", status: "Open", reporter: "Sam", title: "Wrong date",
      description: "Order event", attachments: [{ label: "packet.txt", text: "Packet data" }],
      activity: [{ author: "Sam", text: "Check Tuesday." }],
    } },
    { type: "pull-request-review", review: {
      pullRequest: 3, file: "bug.ts", line: 9, code: "return result", bot: "Reviewer",
      severity: "low", message: "Review this.", reply: { characterId: "sam", text: "Checked." },
    } },
    { type: "commit-preview", commit: { file: { path: "guide.md", text: "Project" }, addedLine: "Resolve dates", explanation: "Shared rule" } },
  ], { characters });
  assert.match(html, /case-author.*case-team.*case-dialogue.*BUG-3.*Description.*Attachments.*Packet data.*Comments.*Check Tuesday.*PR #3.*Inspect CI response.*guide.md.*Resolve dates/s);
});

test("interaction and outcome sections expose stable hooks and focus", () => {
  const html = renderScene([
    { type: "feedback", kind: "hint", text: "Hint text", focus: true },
    { type: "evidence-group", sections: [{ type: "text", text: "Grouped evidence" }] },
    { type: "choices", options: [{ id: "change", label: "Change it", snippet: { text: "preview", collapsible: true } }] },
    { type: "field-selection", fields: ["id", "status"], requiredFields: ["id"] },
    { type: "outcome", text: "Done correctly", correct: true },
    { type: "mistake-review", mistakes: [{ label: "Try it", consequence: "Too early", mistakeDebrief: "Wait for input" }] },
    { type: "references", references: [{ label: "Docs", url: "https://code.claude.com/" }] },
    { type: "actions", actions: [{ label: "Replay", id: "replay", value: "my-case" }, { label: "Archive", href: "#archive" }] },
  ]);
  assert.match(html, /data-kind="hint"[^>]*data-challenge-focus.*Grouped evidence.*value="change".*case-choice-code-details.*preview.*data-challenge-fields.*Select 1 fields.*name="field" value="id".*data-kind="correct".*Done correctly.*case-mistake.*Wait for input.*https:\/\/code.claude.com\/.*challenge-replay.*value="my-case".*href="#archive"/s);
});

test("the terminal section renders controls for the selected session", () => {
  const html = renderScene([{ type: "terminal", terminal: {
    title: "Inspect workspace", prompt: "Find the project file",
    resources: { root: "cart", sessions: [{ characterId: "sam", files: [{ scope: "Project", path: "guide.md", text: "Project guidance" }] }] },
  } }], { names: new Map([["sam", "Sam"]]), sessionId: "sam", inspectionMode: "file-0" });
  assert.match(html, /Inspect workspace.*challenge-session.*aria-pressed="true".*data-challenge-focus.*challenge-inspect.*guide.md.*Project guidance/s);
});
