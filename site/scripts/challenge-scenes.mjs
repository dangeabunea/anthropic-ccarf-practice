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

const validator = new Ajv2020({ validateFormats: false });
validator.addSchema(schema(1), "challenge-v1.schema.json");
const validateV2 = validator.compile(schema(2));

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
  if (scenario.schemaVersion !== 2) throw new Error(`Unsupported challenge version ${scenario.schemaVersion} in ${scenario.id}`);
  if (!validateV2(scenario)) {
    throw new Error(`Invalid challenge ${scenario.id} (version ${scenario.schemaVersion}): ${validator.errorsText(validateV2.errors)}`);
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

  const steps = scenario.steps.map(step => {
    const at = `${scenario.id}/${step.id}`;
    if (step.sceneId === "terminal") {
      const owners = new Set();
      const sessions = step.resources.sessions.map(({ characterId, files: bindings }) => {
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
      return { ...step, resources: { ...step.resources, sessions } };
    }
    const commit = step.resources?.commit;
    return {
      ...step,
      ...(step.review && { review: compileReview(step.review) }),
      ...(step.ticket?.attachments && {
        ticket: {
          ...step.ticket,
          attachments: step.ticket.attachments.map((item, index) => compileExcerpt(item, `${at}/attachments/${index}`)),
        },
      }),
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
          if (!option.snippet) return option;
          if (step.fields) throw new Error(`${at}: decision snippets require visible choices`);
          const { fileId, ...snippet } = option.snippet;
          const source = fileId ? file(fileId, `${at}/${option.id}`) : snippet;
          const language = snippet.language ?? (fileId ? fileLanguage(source) : undefined);
          return { ...option, snippet: { ...snippet, text: source.text, highlightedHtml: highlight(source.text, language) } };
        }),
      }),
      ...(commit && { resources: { commit: {
        file: compileFile(file(commit.fileId, `${at}/resources/commit`)), addedLine: commit.addedLine, explanation: commit.explanation,
      } } }),
    };
  });
  return { ...scenario, steps };
}
