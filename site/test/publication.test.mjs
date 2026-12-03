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
  additionalBank: await json("../../v1.0-july2026/practice-questions/ccarf-questions-d1-d2-d4-d5.json"),
  campaigns: [campaign],
  scenarios: await Promise.all([...new Set([...campaign.scenarioIds, ...manifest.scenarioIds])]
    .map(id => json(`../content/scenarios/${id}.json`))),
  characters: (await json("../assets/characters/characters.json")).characters,
};

test("publish the supplied practice sets under their own domains with stable IDs", async () => {
  const { additionalBank } = source;
  const other = { ...source.scenarios[0], domainId: 2, objectiveIds: ["2.1"] };
  const mixed = { ...source, additionalBank, scenarios: [other, ...source.scenarios.slice(1)] };
  assert.deepEqual(publishCatalog(mixed).scenarios.map(scenario => scenario.domainId), [2, 3, 1, 2, 4, 5]);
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
  assert.deepEqual(output.scenarios.map(s => s.id), ["works-on-my-machine", "buried-in-the-build-log", "incomplete-defect-triage", "nine-days-for-in-stock", "the-date-nobody-printed", "you-said-thursday"]);
  assert.deepEqual(output.scenarios[5].objectiveIds, ["5.1", "5.2"]);
  assert.equal(output.scenarios[5].senderId, "owen");
  assert.deepEqual(output.scenarios[4].objectiveIds, ["4.3"]);
  assert.equal(output.scenarios[4].senderId, "owen");
  for (const scenario of output.scenarios) assert.equal(scenario.schemaVersion, 2, scenario.id);
  assert.deepEqual(output.scenarios[3].objectiveIds, ["2.1"]);
  assert.deepEqual(output.scenarios[2].objectiveIds, ["1.1"]);
  assert.equal(output.scenarios[2].senderId, "elena");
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
  ["duplicate option", x => x.scenarios[0].steps[1].options.push(x.scenarios[0].steps[1].options[0])],
  ["broken transition", x => x.scenarios[0].steps[0].next = "missing"],
  ["evidence leading to a resolution without a result", x => {
    const triage = x.scenarios.find(scenario => scenario.id === "incomplete-defect-triage");
    delete triage.steps.find(step => step.id === "review-tool-fix").options[0].reveal;
  }],
  ["broken retry", x => x.scenarios[0].steps[1].options[0].retry = "resolved"],
  ["missing mistake explanation", x => delete x.scenarios[0].steps[1].options[0].mistakeDebrief],
  ["missing consequence", x => x.scenarios[0].steps[1].options[0].consequence = ""],
  ["missing hint", x => delete x.scenarios[0].steps[1].hint],
  ["unreachable prose decision", x => {
    const clue = x.scenarios[0].steps[0];
    x.scenarios[0].steps[0] = { id: clue.id, type: "evidence", prompt: "Look?", options: [
      { id: "again", label: "Again", reveal: "Still looking.", next: clue.id },
    ] };
  }],
  ["trapped evidence branch", x => {
    const steps = x.scenarios[0].steps;
    steps.push({ id: "trap", type: "evidence", prompt: "Look?", options: [{id:"look", label:"Look", reveal:"Nothing.", next:"trap"}] });
    steps[0] = { ...steps.at(-1), id: steps[0].id };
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
  const sessions = s => s.steps[0].resources.sessions;
  const cases = [
    s => s.steps[0].sceneId = "unknown-scene",
    s => s.steps[0].next = "missing",
    s => s.steps[0].resources.root = "",
    s => delete s.steps[0].resources,
    s => sessions(s).splice(0),
    s => sessions(s).push(sessions(s)[0]),
    s => sessions(s)[0].characterId = "missing",
    s => sessions(s)[0].files[0].fileId = "missing",
    s => sessions(s)[0].files[0].text = "ambiguous binding",
    s => sessions(s)[0].files[1].path = "",
    s => delete s.resources.files["project-guide"],
    s => s.steps[2].resources.commit.fileId = "missing",
    s => s.steps[2].resources.commit.addedLine = "",
    s => s.steps[2].resources.commit.explanation = "",
  ];
  for (const mutate of cases) {
    const copy = structuredClone(input);
    mutate(copy.scenarios[0]);
    assert.throws(() => publishCatalog(copy), /works-on-my-machine/, String(mutate));
  }
  scenario.resources.files["project-guide"].text = "Updated shared guidance";
  sessions(scenario)[0].files.push({ scope: "Local", path: "notes.md", text: "Only Leo" });
  const [published] = publishCatalog(input).scenarios;
  const [leo, mara] = sessions(published);
  assert.equal(leo.files.length, 3);
  assert.equal(mara.files.length, 2);
  assert.equal(leo.files[0].text, "Updated shared guidance");
  assert.equal(mara.files[0].text, published.steps[2].resources.commit.file.text);
});

test("reject a schema decision requiring a field the learner cannot select", () => {
  const input = structuredClone(source);
  const decision = input.scenarios.flatMap(scenario => scenario.steps).find(step => step.fields);
  decision.requiredFields.push("unavailable");
  assert.throws(() => publishCatalog(input), /Invalid required fields/);
});

test("reject an unknown speaker in a workflow conversation", () => {
  const input = structuredClone(source);
  const scene = input.scenarios.flatMap(scenario => scenario.steps).find(step => step.dialogue);
  scene.dialogue[0].characterId = "unknown-speaker";
  assert.throws(() => publishCatalog(input), /Unknown speaker/);
});

test("v2 decision sections require valid speakers, excerpt sources and unambiguous placement", () => {
  const input = structuredClone(source);
  const inventory = input.scenarios.find(scenario => scenario.id === "nine-days-for-in-stock");
  const decision = inventory.steps.find(step => step.id === "repair-prompt");
  const [registration, dialogue] = decision.sections;
  dialogue.lines[0].characterId = "elena";
  assert.throws(() => publishCatalog(input), /Unknown speaker in nine-days-for-in-stock\/repair-prompt/);
  dialogue.lines[0].characterId = "leo";
  const fileId = registration.excerpt.fileId;
  registration.excerpt.fileId = "missing";
  assert.throws(() => publishCatalog(input), /unknown file missing/);
  registration.excerpt.fileId = fileId;
  decision.excerpts = [{ label: "Additional excerpt", text: "Ambiguous placement." }];
  assert.throws(() => publishCatalog(input), /Invalid challenge nine-days-for-in-stock/);
});
