import { compileScenes } from "./challenge-scenes.mjs";
import { validateBank } from "../src/study.ts";

function check(condition, message) {
  if (!condition) throw new Error(message);
}

function text(value, field) {
  check(typeof value === "string" && value.trim(), `Missing ${field}`);
}

function indexById(items, group) {
  const index = new Map();
  for (const item of items) {
    check(typeof item.id === "string" && /^[a-z0-9][a-z0-9-]*$/.test(item.id), `Invalid ID in ${group}`);
    check(!index.has(item.id), `Duplicate ID ${item.id} in ${group}`);
    index.set(item.id, item);
  }
  return index;
}

function select(ids, index, group) {
  check(Array.isArray(ids) && ids.length && new Set(ids).size === ids.length, `Empty or repeated IDs in ${group}`);
  return ids.map(id => {
    check(index.has(id), `Unknown ID ${id} in ${group}`);
    return index.get(id);
  });
}

function walk(initial, edges) {
  const visited = new Set(initial);
  for (const id of visited) {
    for (const next of edges.get(id)) visited.add(next);
  }
  return visited;
}

function validateTerminalWorkspace(scenario, at) {
  const workspace = scenario.terminal;
  check(workspace, `Missing terminal workspace in ${at}`);
  text(workspace.root, `workspace root in ${at}`);
  text(workspace.commitExplanation, `commit explanation in ${at}`);
  check(Array.isArray(workspace.files), `Missing files in ${at}`);
  const paths = new Set();
  for (const file of workspace.files) {
    text(file.path, `file path in ${at}`);
    check(!paths.has(file.path), `Duplicate file ${file.path} in ${at}`);
    paths.add(file.path);
    text(file.text, `contents of ${file.path} in ${at}`);
  }
  check(paths.has(workspace.projectInstructions), `Missing project instructions in ${at}`);
  check(Array.isArray(workspace.sessions) && workspace.sessions.length, `Missing sessions in ${at}`);
  const owners = new Set();
  for (const session of workspace.sessions) {
    const id = session.characterId;
    check(scenario.characterIds.includes(id) && !owners.has(id), `Unknown or duplicate session owner ${id} in ${at}`);
    owners.add(id);
    text(session.memoryPath, `memory path for ${id} in ${at}`);
    text(session.excerpt, `personal instructions for ${id} in ${at}`);
  }
  check(Array.isArray(workspace.steps), `Missing terminal steps in ${at}`);
  const inspections = workspace.steps.filter(step => step.sceneId === "terminal" && step.sessions === true);
  check(inspections.length === 1, `Expected one session inspection in ${at}`);
  text(inspections[0].title, `session inspection title in ${at}`);
  text(inspections[0].prompt, `session inspection prompt in ${at}`);
  const commits = workspace.steps.filter(step => step.sceneId === "commit");
  check(commits.length === 1 && commits[0].path === workspace.projectInstructions, `Expected one project instruction commit in ${at}`);
  text(commits[0].addedLine, `committed instruction in ${at}`);
}

function validateSteps(scenario) {
  function validateDialogueLine(line, at) {
    check(scenario.characterIds.includes(line.characterId), `Unknown speaker in ${at}`);
    text(line.text, `dialogue in ${at}`);
  }
  function validateExcerpt(excerpt, step, at) {
    if (excerpt.intro !== undefined) text(excerpt.intro, `excerpt introduction in ${at}`);
    if (excerpt.afterDebrief !== undefined) {
      check(step.type === "resolution" && typeof excerpt.afterDebrief === "boolean", `Invalid debrief excerpt placement in ${at}`);
    }
    text(excerpt.label, `excerpt label in ${at}`);
    text(excerpt.text, `excerpt text in ${at}`);
  }
  if (scenario.dialogue !== undefined) {
    check(Array.isArray(scenario.dialogue) && scenario.dialogue.length, `Invalid dialogue in ${scenario.id}`);
    for (const line of scenario.dialogue) validateDialogueLine(line, scenario.id);
  }
  const steps = indexById(scenario.steps, scenario.id);
  check(steps.get(scenario.start)?.type === "evidence", `Invalid start in ${scenario.id}`);
  const forward = new Map();
  const backward = new Map([...steps.keys()].map(id => [id, []]));
  const resolutions = [];
  for (const step of steps.values()) {
    const at = `${scenario.id}/${step.id}`;
    const targets = [];
    forward.set(step.id, targets);
    if (step.sceneId !== undefined) {
      check(step.type === "evidence" && step.sceneId === "terminal", `Unknown scene in ${at}`);
      check(steps.get(step.next)?.type === "decision", `Invalid terminal destination in ${at}`);
      if (scenario.schemaVersion === undefined) validateTerminalWorkspace(scenario, at);
      targets.push(step.next);
      backward.get(step.next).push(step.id);
    }
    for (const attachment of step.ticket?.attachments ?? []) validateExcerpt(attachment, step, at);
    if (step.excerpts !== undefined) {
      check(Array.isArray(step.excerpts) && step.excerpts.length, `Invalid excerpts in ${at}`);
      for (const excerpt of step.excerpts) validateExcerpt(excerpt, step, at);
    }
    if (step.sections !== undefined) {
      check(scenario.schemaVersion === 2, `Decision sections require schema version 2 in ${at}`);
      for (const section of step.sections) {
        if (section.type === "excerpt") validateExcerpt(section.excerpt, step, at);
        else for (const line of section.lines) validateDialogueLine(line, at);
      }
    }
    if (step.type === "resolution") {
      if (step.review !== undefined) {
        const review = step.review;
        for (const key of ["file", "code", "bot", "message"]) text(review[key], `${key} in ${at}`);
        for (const key of ["line", "pullRequest"]) {
          check(Number.isSafeInteger(review[key]) && review[key] > 0, `Invalid ${key} in ${at}`);
        }
        check(["low", "medium", "high"].includes(review.severity), `Invalid severity in ${at}`);
        validateDialogueLine(review.reply, at);
      }
      resolutions.push(step.id);
      if (scenario.schemaVersion !== 3) text(step.debrief, `debrief in ${at}`);
      check(Array.isArray(step.references) && step.references.length, `Missing references in ${at}`);
      for (const ref of step.references) {
        text(ref.label, `reference label in ${at}`);
        const url = new URL(ref.url);
        check(["https://code.claude.com", "https://platform.claude.com", "https://docs.anthropic.com"].includes(url.origin), `Invalid official reference in ${at}`);
      }
      continue;
    }
    check(["evidence", "decision"].includes(step.type), `Unknown step type in ${at}`);
    if (scenario.schemaVersion !== 3) text(step.prompt, `prompt in ${at}`);
    if (step.context !== undefined) text(step.context, `step context in ${at}`);
    if (step.dialogue !== undefined) {
      check(step.type === "evidence" && !step.sceneId && Array.isArray(step.dialogue) && step.dialogue.length, `Invalid dialogue in ${at}`);
      for (const line of step.dialogue) validateDialogueLine(line, at);
    }
    if (step.sceneId === "terminal" && step.options === undefined) continue;
    const options = indexById(step.options, at);
    check(options.size, `Missing options in ${at}`);
    if (step.type === "decision") {
      if (step.fields || step.requiredFields) {
        check(Array.isArray(step.fields) && Array.isArray(step.requiredFields) && step.requiredFields.length &&
          step.requiredFields.every(field => step.fields.includes(field)), `Invalid required fields in ${at}`);
        check(step.options.length === 2, `Field selection needs two outcomes in ${at}`);
      }
      text(step.hint, `hint in ${at}`);
      check(step.options.some(o => o.correct === true) && step.options.some(o => o.correct === false), `Missing success or recovery in ${at}`);
    }
    for (const option of options.values()) {
      text(option.label, `option label in ${at}`);
      let target = option.next;
      const destination = steps.get(target);
      if (step.type === "evidence") {
        if (option.reveal !== undefined) text(option.reveal, `reveal in ${at}`);
        check(["evidence", "decision"].includes(destination?.type) ||
          (destination?.type === "resolution" && option.reveal !== undefined), `Invalid evidence target in ${at}`);
      } else {
        text(option.consequence, `consequence in ${at}`);
        check(typeof option.correct === "boolean", `Invalid correctness in ${at}`);
        if (option.correct) {
          check((["decision", "resolution"].includes(destination?.type) ||
            (destination?.type === "evidence" && !destination.sceneId)) && !("retry" in option), `Invalid success target in ${at}`);
        } else {
          target = option.retry;
          check(target === step.id && !("next" in option), `Invalid retry in ${at}`);
          text(option.mistakeDebrief, `mistake debrief in ${at}`);
        }
      }
      if (step.sceneId !== "terminal") {
        targets.push(target);
        backward.get(target).push(step.id);
      }
    }
  }
  check(walk([scenario.start], forward).size === steps.size, `Unreachable step in ${scenario.id}`);
  check(walk(resolutions, backward).size === steps.size, `Unreachable resolution in ${scenario.id}`);
}

function publishAdditionalBanks(source) {
  const banks = {};
  check(Array.isArray(source.domains) && source.domains.length && new Set(source.domains).size === source.domains.length, "Invalid practice domains");
  const scenarios = Object.fromEntries(Object.entries(source.scenarios).map(([id, scenario]) => {
    text(scenario.name, `practice scenario ${id}`);
    return [id, scenario.name];
  }));
  const taskStatements = Object.fromEntries(Object.entries(source.taskStatements).map(([id, title]) => [id, { title }]));
  const questions = source.questions;
  validateBank({ scenarios, taskStatements, questions }, { requireObjectiveDocs: false });
  check(Object.keys(taskStatements).every(id => source.domains.includes(Number(id.split(".")[0]))), "Objective belongs to an undeclared practice domain");
  for (const domain of source.domains) {
    check([1, 2, 4, 5].includes(domain), `Invalid additional practice domain ${domain}`);
    const domainQuestions = questions.filter(question => question.task.startsWith(`${domain}.`));
    check(domainQuestions.length, `No questions for practice domain ${domain}`);
    const objectives = new Set(domainQuestions.map(question => question.task));
    banks[domain] = {
      scenarios,
      taskStatements: Object.fromEntries([...objectives].map(id => [id, taskStatements[id]])),
      questions: domainQuestions,
    };
  }
  return banks;
}

export function publishCatalog({ manifest, bank, additionalBank, campaigns, scenarios, characters }) {
  check(manifest.version === 1, "Unsupported prototype manifest version");
  validateBank(bank);
  const questions = select(manifest.questionIds, indexById(bank.questions, "bank"), "manifest questions");
  const incidents = indexById(scenarios, "scenarios");
  const published = select(manifest.scenarioIds, incidents, "manifest scenarios");
  const registry = indexById(characters, "characters");
  const objectives = new Map(Object.entries(bank.taskStatements));
  const additionalObjectives = new Map(Object.entries(additionalBank?.taskStatements ?? {}));
  const usedObjectives = new Set(questions.map(q => q.task));
  const cast = new Set();
  for (const scenario of published) {
    for (const field of scenario.schemaVersion === 3 ? ["title", "difficulty"] : ["title", "difficulty", "briefing"]) text(scenario[field], `${field} in ${scenario.id}`);
    check(Number.isFinite(scenario.minutes) && scenario.minutes > 0, `Invalid minutes in ${scenario.id}`);
    check([1, 2, 3, 4, 5].includes(scenario.domainId), `Invalid domain in ${scenario.id}`);
    select(scenario.objectiveIds, scenario.domainId === 3 ? objectives : additionalObjectives, scenario.id);
    check(scenario.objectiveIds.every(id => id.startsWith(`${scenario.domainId}.`)), `Objective outside assigned domain in ${scenario.id}`);
    for (const id of scenario.objectiveIds) usedObjectives.add(id);
    for (const member of select(scenario.characterIds, registry, scenario.id)) cast.add(member);
    check(scenario.characterIds.includes(scenario.senderId), `Unknown sender in ${scenario.id}`);
    if (scenario.schemaVersion === undefined) validateSteps(scenario);
  }
  if (manifest.featuredCharacterIds?.length) {
    for (const member of select(manifest.featuredCharacterIds, registry, "featured characters")) cast.add(member);
  }
  const publishedIds = new Set(manifest.scenarioIds);
  const publishedCampaigns = [];
  for (const campaign of indexById(campaigns, "campaigns").values()) {
    text(campaign.title, "campaign title");
    text(campaign.intro, "campaign intro");
    select(campaign.scenarioIds, incidents, campaign.id);
    const scenarioIds = campaign.scenarioIds.filter(id => publishedIds.has(id));
    if (scenarioIds.length) publishedCampaigns.push({ ...campaign, scenarioIds });
  }
  const sampleBank = { ...bank, questions, taskStatements: Object.fromEntries([...objectives].filter(([id]) => usedObjectives.has(id))) };
  return {
    practiceBanks: { ...(additionalBank ? publishAdditionalBanks(additionalBank) : {}), 3: sampleBank },
    bank: sampleBank,
    scenarios: published.map(scenario => {
      const compiled = compileScenes(scenario);
      if (scenario.schemaVersion !== undefined) validateSteps(compiled);
      return compiled;
    }),
    campaigns: publishedCampaigns,
    characters: [...cast].map(({ id, name, portrait, role, intro }) => {
      text(name, `character name for ${id}`);
      check(typeof portrait === "string" && /^[a-z][a-z0-9-]*\.png$/.test(portrait), `Invalid portrait for ${id}`);
      return { id, name, portrait, role, intro };
    }),
  };
}
