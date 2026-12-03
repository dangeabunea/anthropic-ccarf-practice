import { readFileSync } from "node:fs";
import { extname } from "node:path";
import Ajv2020 from "ajv/dist/2020.js";
import highlighter from "highlight.js/lib/core";
import javascript from "highlight.js/lib/languages/javascript";
import typescript from "highlight.js/lib/languages/typescript";
import json from "highlight.js/lib/languages/json";
import yaml from "highlight.js/lib/languages/yaml";
import bash from "highlight.js/lib/languages/bash";
import python from "highlight.js/lib/languages/python";
import { reviewPayload } from "../src/study.ts";

for (const [name, grammar] of Object.entries({ javascript, typescript, json, yaml, bash, python })) {
  highlighter.registerLanguage(name, grammar);
}

function fileLanguage(file) {
  const language = file.language || extname(file.path).slice(1);
  return highlighter.getLanguage(language) ? language : undefined;
}

function detectLanguage(text) {
  // JSON containing shell commands can score higher as shell than JSON.
  if (/^\s*(?:\{|\[)/.test(text)) {
    try {
      JSON.parse(text);
      return "json";
    } catch {
      // Object literals and partial examples can still be highlighted as code.
    }
  }
  if (/^\s*[\w./-]+[ \t]+--?[a-z]/i.test(text)) return "bash";
  return highlighter.highlightAuto(text).language ?? "javascript";
}

function highlight(text, language = detectLanguage(text)) {
  return highlighter.highlight(text, { language }).value;
}

function compileFile(file) {
  const language = fileLanguage(file);
  if (!language && file.language !== "code") return file;
  return { ...file, highlightedHtml: highlight(file.text, language) };
}

function compileReview(review) {
  return {
    ...review,
    highlightedCode: highlight(review.code, fileLanguage({ path: review.file })),
    highlightedPayload: highlight(reviewPayload(review), "json"),
  };
}

function schema(version) {
  return JSON.parse(readFileSync(new URL(`../content/schemas/challenge-v${version}.schema.json`, import.meta.url)));
}

const validator = new Ajv2020({ validateFormats: false, discriminator: true });
validator.addSchema(schema(1), "challenge-v1.schema.json");
validator.addSchema(schema(2), "challenge-v2.schema.json");
const validateV2 = validator.getSchema("challenge-v2.schema.json");
const validateV3 = validator.compile(schema(3));

// Keep v1 terminal scenarios playable through the same scene renderer.
function legacySteps(scenario) {
  const workspace = scenario.terminal;
  const inspection = workspace.steps.find(step => step.sceneId === "terminal" && step.sessions);
  const commit = workspace.steps.find(step => step.sceneId === "commit");
  const project = workspace.files.find(file => file.path === workspace.projectInstructions);
  return scenario.steps.map(step => {
    if (step.sceneId === "terminal") return {
      ...step, title: inspection.title, prompt: inspection.prompt,
      resources: { root: workspace.root, sessions: workspace.sessions.map(session => ({
        characterId: session.characterId, files: [
          { ...project, scope: "Project" },
          { path: session.memoryPath, text: session.excerpt, scope: "User" },
        ],
      })) },
    };
    if (step.type === "resolution") return { ...step, resources: {
      commit: { file: project, addedLine: commit.addedLine, explanation: workspace.commitExplanation },
    } };
    return step;
  });
}

export function compileScenes(scenario) {
  if (scenario.schemaVersion === undefined) {
    return scenario.steps.some(step => step.sceneId === "terminal")
      ? { ...scenario, steps: legacySteps(scenario) } : scenario;
  }
  const validate = { 2: validateV2, 3: validateV3 }[scenario.schemaVersion];
  if (!validate) throw new Error(`Unsupported challenge version ${scenario.schemaVersion} in ${scenario.id}`);
  if (!validate(scenario)) {
    const errors = validate.errors;
    if (scenario.schemaVersion === 3) {
      const match = errors.find(error => /\/sections\/\d+/.test(error.instancePath));
      if (match) {
        const path = match.instancePath.match(/^\/(?:steps\/(\d+)|briefing)\/sections\/(\d+)/);
        if (path) {
          const [, stepIndex, sectionIndex] = path;
          const stepId = stepIndex === undefined ? "briefing" : scenario.steps[stepIndex].id ?? stepIndex;
          const prefix = path[0];
          const details = errors.filter(error => error.instancePath.startsWith(prefix));
          throw new Error(`Invalid challenge ${scenario.id}/${stepId}/sections/${sectionIndex}: ${validator.errorsText(details)}`);
        }
      }
    }
    throw new Error(`Invalid challenge ${scenario.id} (version ${scenario.schemaVersion}): ${validator.errorsText(errors)}`);
  }
  const files = new Map(Object.entries(scenario.resources?.files ?? {}));
  function file(id, location) {
    if (!files.has(id)) throw new Error(`${location}: unknown file ${id}`);
    return files.get(id);
  }

  function compileExcerpt({ fileId, ...item }, location) {
    const source = fileId ? file(fileId, location) : item;
    const { text } = source;
    const inferred = fileId ? fileLanguage(source) : undefined;
    if (item.format === "diff") {
      const language = item.diffLanguage ?? inferred ?? detectLanguage(text);
      return { ...item, text, highlightedLines: text.split("\n").map(line => highlight(line, language)) };
    }
    const format = item.format ?? (inferred || source.language === "code" ? "code" : undefined);
    if (format && format !== "prose" && format !== "document") {
      return { ...item, format, text, highlightedHtml: highlight(text, format === "code" ? inferred : format) };
    }
    return { ...item, text };
  }

  function compileTerminal(workspace, at) {
    const owners = new Set();
    const sessions = workspace.sessions.map(({ characterId, files: bindings }) => {
      if (!scenario.characterIds.includes(characterId) || owners.has(characterId)) {
        throw new Error(`${at}: unknown or duplicate session owner ${characterId}`);
      }
      owners.add(characterId);
      const files = bindings.map((binding, i) => {
        if (!binding.fileId) return compileFile(binding);
        const source = file(binding.fileId, `${at}/${characterId}/files/${i}`);
        return { ...compileFile(source), scope: binding.scope };
      });
      return { characterId, files };
    });
    return { ...workspace, sessions };
  }

  function compileOption(option, at, fields = false) {
    if (!option.snippet) return option;
    if (fields) throw new Error(`${at}: decision snippets require visible choices`);
    const { fileId, ...snippet } = option.snippet;
    const source = fileId ? file(fileId, `${at}/${option.id}`) : snippet;
    const language = snippet.language ?? (fileId ? fileLanguage(source) : undefined);
    return { ...option, snippet: { ...snippet, text: source.text, highlightedHtml: highlight(source.text, language) } };
  }

  function compileCommit(commit, at) {
    return { file: compileFile(file(commit.fileId, at)), addedLine: commit.addedLine, explanation: commit.explanation };
  }

  function compileTicket(ticket, at) {
    return ticket.attachments ? {
      ...ticket, attachments: ticket.attachments.map((item, index) => compileExcerpt(item, `${at}/attachments/${index}`)),
    } : ticket;
  }

  if (scenario.schemaVersion === 3) {
    return compileV3(scenario, { compileExcerpt, compileOption, compileTicket, compileTerminal, compileCommit });
  }

  const steps = scenario.steps.map(step => {
    const at = `${scenario.id}/${step.id}`;
    if (step.sceneId === "terminal") return { ...step, resources: compileTerminal(step.resources, at) };
    const commit = step.resources?.commit;
    return {
      ...step,
      ...(step.review && { review: compileReview(step.review) }),
      ...(step.ticket && { ticket: compileTicket(step.ticket, at) }),
      ...(step.excerpts && {
        excerpts: step.excerpts.map((item, index) => compileExcerpt(item, `${at}/excerpts/${index}`)),
      }),
      ...(step.sections && {
        sections: step.sections.map((section, index) => section.type === "excerpt"
          ? { ...section, excerpt: compileExcerpt(section.excerpt, `${at}/sections/${index}/excerpt`) }
          : section),
      }),
      ...(step.type === "decision" && {
        options: step.options.map(option => {
          return compileOption(option, at, Boolean(step.fields));

        }),
      }),
      ...(commit && { resources: { commit: compileCommit(commit, `${at}/resources/commit`) } }),
    };
  });
  return { ...scenario, steps };
}


const contentTypes = new Set(["heading", "text", "dialogue", "excerpt", "support-ticket", "qa-case"]);

function compileV3(scenario, { compileExcerpt, compileOption, compileTicket, compileTerminal, compileCommit }) {
  function requireAt(ok, at, message) {
    if (!ok) throw new Error(`${at}: ${message}`);
  }

  function validateSpeaker(line, at) {
    requireAt(scenario.characterIds.includes(line.characterId), at, "Unknown speaker");
  }

  function compileSection(section, at) {
    switch (section.type) {
      case "dialogue":
        section.lines.forEach(line => validateSpeaker(line, at));
        return section;
      case "excerpt": return { ...section, excerpt: compileExcerpt(section.excerpt, at) };
      case "support-ticket": return { ...section, ticket: compileTicket(section.ticket, at) };
      case "terminal": {
        const { title, prompt, resources } = section;
        return { type: "terminal", terminal: { title, prompt, resources: compileTerminal(resources, at) } };
      }
      case "choices":
      case "field-selection":
        return { ...section, options: section.options.map(option => compileOption(option, at, section.type === "field-selection")) };
      case "pull-request-review":
        validateSpeaker(section.review.reply, at);
        return { ...section, review: compileReview(section.review) };
      case "commit-preview": return { ...section, commit: compileCommit(section.commit, at) };
      default: return section;
    }
  }

  const briefingScene = scenario.briefing.sections.map((section, index) => {
    const at = `${scenario.id}/briefing/sections/${index}`;
    requireAt(index === 0 ? section.type === "text" : contentTypes.has(section.type), at,
      "Briefing starts with text and uses read-only sections");
    return compileSection(section, at);
  });

  const resolutionTypes = new Set(["outcome", "mistake-review", "references", "pull-request-review", "commit-preview"]);
  const steps = scenario.steps.map(({ sections, ...step }) => {
    const at = `${scenario.id}/${step.id}/sections`;
    const last = sections.length - 1;
    for (const [index, section] of sections.entries()) {
      let valid;
      switch (step.type) {
        case "evidence":
          valid = index === last ? section.type === "choices" : contentTypes.has(section.type);
          break;
        case "decision":
          valid = index === last ? ["choices", "field-selection"].includes(section.type)
            : index === last - 1 ? section.type === "question" : contentTypes.has(section.type);
          break;
        case "terminal": valid = contentTypes.has(section.type) || section.type === "terminal"; break;
        case "resolution": valid = contentTypes.has(section.type) || resolutionTypes.has(section.type); break;
      }
      requireAt(valid, `${at}/${index}`, `Invalid ${section.type} placement for ${step.type}`);
    }
    const scene = sections.map((section, index) => compileSection(section, `${at}/${index}`));
    const ofType = type => scene.filter(section => section.type === type);
    if (step.type === "terminal") {
      const terminals = ofType("terminal");
      requireAt(terminals.length === 1, at, "Expected exactly one terminal");
      return { ...step, type: "evidence", sceneId: "terminal", ...terminals[0].terminal, scene };
    }
    if (step.type === "resolution") {
      for (const required of ["outcome", "mistake-review", "references"]) {
        requireAt(ofType(required).length === 1, at, `Expected exactly one ${required}`);
      }
      return { ...step, scene, references: ofType("references")[0].references };
    }

    const control = scene[last];
    const isDecision = step.type === "decision";
    requireAt(!isDecision || scene[last - 1]?.type === "question", `${at}/${last}`, "Decision requires a question before controls");
    requireAt(control.options.every(option => ("correct" in option) === isDecision), `${at}/${last}`,
      "Choices must match the step's workflow type");
    return {
      ...step, scene, options: control.options,
      ...(control.type === "field-selection" && { fields: control.fields, requiredFields: control.requiredFields }),
    };
  });

  return { ...scenario, briefing: briefingScene[0].text, briefingScene, steps };
}
