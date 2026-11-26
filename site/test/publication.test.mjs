import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { publishCatalog } from "../scripts/publish.mjs";

async function json(path) {
  return JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"));
}

const manifest = await json("../content/prototype.json");
const campaign = await json("../content/campaigns/project-rescue.json");
const source = {
  manifest,
  bank: await json("../../v1.0-july2026/practice-questions/domain3-questions.json"),
  campaigns: [campaign],
  scenarios: await Promise.all(campaign.scenarioIds.map(id => json(`../content/scenarios/${id}.json`))),
  characters: (await json("../assets/characters/characters.json")).characters,
};

test("publish the supplied practice sets under their own domains with stable IDs", async () => {
  const additionalBank = await json("../../v1.0-july2026/practice-questions/ccarf-questions-d1-d2-d4-d5.json");
  const other = { ...source.scenarios[0], domainId: 2, objectiveIds: ["2.1"] };
  const mixed = { ...source, additionalBank, scenarios: [other, ...source.scenarios.slice(1)] };
  assert.deepEqual(publishCatalog(mixed).scenarios.map(scenario => scenario.domainId), [2, 3]);
  assert.throws(() => publishCatalog({ ...mixed, scenarios: [{ ...other, objectiveIds: ["3.1"] }, ...mixed.scenarios.slice(1)] }));
  const output = publishCatalog({ ...source, additionalBank });
  assert.deepEqual(Object.keys(output.practiceBanks), ["1", "2", "3", "4", "5"]);
  assert.deepEqual(output.practiceBanks[3], output.bank);
  assert.equal(output.bank.questions.length, 12);
  for (const domain of additionalBank.domains) {
    const expected = additionalBank.questions.filter(q => q.task.startsWith(`${domain}.`));
    assert.equal(expected.length, 12);
    assert.deepEqual(output.practiceBanks[domain].questions, expected);
    assert.ok(Object.keys(output.practiceBanks[domain].taskStatements).every(id => id.startsWith(`${domain}.`)));
  }
  const invalid = structuredClone(additionalBank);
  invalid.domains.pop();
  assert.throws(() => publishCatalog({ ...source, additionalBank: invalid }), /domain/i);
});

test("publish the approved sample in manifest order, independent of source order", () => {
  const input = structuredClone(source);
  input.bank.questions.reverse();
  input.scenarios.reverse();
  const output = publishCatalog(input);
  assert.deepEqual(output.bank.questions.map(q => q.id), ["q31", "q32", "q33", "q34", "q35", "q36", "q37", "q38", "q39", "q40", "q41", "q42"]);
  assert.deepEqual(output.scenarios.map(s => s.id), ["works-on-my-machine", "buried-in-the-build-log"]);
  assert.deepEqual(output.campaigns[0].scenarioIds, ["works-on-my-machine", "buried-in-the-build-log"]);
  assert.deepEqual(output.characters.map(c => c.id), ["leo", "mara", "elena", "owen"]);
  assert.deepEqual(output.characters.map(c => c.role), ["Software engineer", "Senior engineer", "AI architect", "PM"]);
  for (const member of output.characters) {
    assert.ok(member.intro?.trim(), `Missing introduction for ${member.name}`);
    assert.equal(member.intro, input.characters.find(c => c.id === member.id).intro);
  }
  assert.deepEqual(Object.keys(output.bank.taskStatements), ["3.1", "3.2", "3.3", "3.4", "3.5", "3.6"]);
  assert.deepEqual(output.bank.questions, manifest.questionIds.map(id => source.bank.questions.find(q => q.id === id)));
  assert.equal(input.scenarios.length, source.scenarios.length);
  assert.equal(input.bank.questions.length, source.bank.questions.length);
});

const invalid = [
  ["missing scenario domain", x => delete x.scenarios[0].domainId],
  ["invalid scenario domain", x => x.scenarios[0].domainId = 6],
  ["string scenario domain", x => x.scenarios[0].domainId = "3"],
  ["objective in a different domain", x => x.scenarios[0].domainId = 2],
  ["manifest version", x => x.manifest.version++],
  ["unknown question", x => x.manifest.questionIds.push("missing")],
  ["duplicate publication ID", x => x.manifest.scenarioIds.push(x.manifest.scenarioIds[0])],
  ["unknown scenario", x => x.manifest.scenarioIds[0] = "missing"],
  ["unknown objective", x => x.scenarios[0].objectiveIds.push("missing")],
  ["unknown character", x => x.scenarios[0].characterIds.push("missing")],
  ["sender outside cast", x => x.scenarios[0].senderId = "owen"],
  ["unsafe portrait", x => x.characters[0].portrait = "../leo.png"],
  ["duplicate source ID", x => x.scenarios.push(x.scenarios[0])],
  ["unknown question scenario", x => x.bank.questions[0].scenario = "missing"],
  ["unknown question objective", x => x.bank.questions[0].task = "missing"],
  ["missing answer option", x => x.bank.questions[0].correct = "missing"],
  ["unknown campaign incident", x => x.campaigns[0].scenarioIds.push("missing")],
  ["duplicate step", x => x.scenarios[0].steps.push(x.scenarios[0].steps[0])],
  ["duplicate option", x => x.scenarios[0].steps[0].options.push(x.scenarios[0].steps[0].options[0])],
  ["broken transition", x => x.scenarios[0].steps[0].options[0].next = "missing"],
  ["broken retry", x => x.scenarios[0].steps[1].options[0].retry = "resolved"],
  ["missing mistake explanation", x => delete x.scenarios[0].steps[1].options[0].mistakeDebrief],
  ["missing consequence", x => x.scenarios[0].steps[1].options[0].consequence = ""],
  ["missing hint", x => delete x.scenarios[0].steps[1].hint],
  ["unreachable prose decision", x => {
    const clue = x.scenarios[0].steps[0];
    delete clue.sceneId;
    clue.options[1].next = clue.id;
  }],
  ["trapped evidence branch", x => {
    const steps = x.scenarios[0].steps;
    steps.push({ id: "trap", type: "evidence", prompt: "Look?", options: [{id:"look", label:"Look", reveal:"Nothing.", next:"trap"}] });
    steps[0].options[0].next = "trap";
  }],
  ["missing success", x => x.scenarios[0].steps[1].options.pop()],
  ["unofficial reference", x => x.scenarios[0].steps[2].references[0].url = "https://example.com/"],
];
for (const [label, change] of invalid) {
  test(`reject ${label}`, () => {
    const input = structuredClone(source);
    change(input);
    assert.throws(() => publishCatalog(input));
  });
}

test("publish a terminal investigation only with resolvable session, file, commit and decision references", () => {
  const input = structuredClone(source);
  const scenario = input.scenarios[0];
  Object.assign(scenario.steps[0], { sceneId: "terminal", next: "apply-fix" });
  scenario.terminal.commitExplanation = "A fresh checkout includes the team layout.";
  delete scenario.steps[0].options;
  publishCatalog(input);
  const sessionScene = s => s.terminal.steps.find(step => step.sceneId === "terminal" && step.sessions);
  const cases = [
    s => delete s.terminal,
    s => s.steps[0].sceneId = "unknown-scene",
    s => s.steps[0].next = "investigate",
    s => s.steps[0].next = "missing",
    s => s.terminal.root = "",
    s => s.terminal.files.push(s.terminal.files[0]),
    s => s.terminal.files[0].text = "",
    s => s.terminal.projectInstructions = "missing",
    s => s.terminal.sessions = [],
    s => s.terminal.sessions.push(s.terminal.sessions[0]),
    s => s.terminal.sessions[0].characterId = "missing",
    s => s.terminal.sessions[0].memoryPath = "",
    s => s.terminal.sessions[0].excerpt = "",
    s => sessionScene(s).sessions = false,
    s => s.terminal.steps.push({ ...sessionScene(s), id: "second-terminal" }),
    s => sessionScene(s).title = "",
    s => sessionScene(s).prompt = "",
    s => s.terminal.steps = s.terminal.steps.filter(step => step.sceneId !== "commit"),
    s => s.terminal.steps.push(s.terminal.steps.find(step => step.sceneId === "commit")),
    s => s.terminal.steps.find(step => step.sceneId === "commit").path = "README.md",
    s => s.terminal.steps.find(step => step.sceneId === "commit").addedLine = "",
    s => s.terminal.commitExplanation = "",
  ];
  for (const mutate of cases) {
    const copy = structuredClone(input);
    mutate(copy.scenarios[0]);
    assert.throws(() => publishCatalog(copy), /works-on-my-machine\/investigate/, String(mutate));
  }
});
