import type { Section } from "./challenge-scene.ts";

export type Option = { id: string; text: string; why: string };
export type Question = {
  id: string;
  task: string;
  scenario: string;
  stem: string;
  options: Option[];
  correct: string | string[];
  explanation: string;
};
export type Bank = {
  scenarios: Record<string, string>;
  taskStatements: Record<string, { title: string; docs?: string }>;
  questions: Question[];
};

type Evidence = { id: string; label: string; reveal?: string; next: string };
type CodeLanguage = "javascript" | "typescript" | "json" | "yaml" | "bash" | "python";
export type Excerpt = {
  format?: "code" | "diff" | CodeLanguage | "prose" | "document"; collapsible?: boolean; afterDebrief?: boolean;
  intro?: string; label: string; text: string; highlightedHtml?: string; highlightedLines?: string[];
};
export type DialogueLine = { characterId: string; text: string };
type DecisionSection =
  | { type: "excerpt"; excerpt: Excerpt }
  | { type: "dialogue"; lines: DialogueLine[] };
export type ReviewThread = {
  pullRequest: number; file: string; line: number; code: string;
  highlightedCode?: string; highlightedPayload?: string;
  bot: string; severity: "low" | "medium" | "high"; message: string; reply: DialogueLine;
};
export function reviewPayload({ file, line, severity, message }: ReviewThread) {
  return JSON.stringify({ structured_output: { findings: [{ file, line, severity, message }] } }, null, 2);
}
export type Fix = { id: string; label: string; consequence: string; snippet?: { language?: CodeLanguage; text: string; collapsible?: boolean; highlightedHtml?: string } } & (
  { correct: true; next: string } | { correct: false; retry: string; mistakeDebrief: string }
);
export type SceneFile = { path: string; text: string; language?: string; highlightedHtml?: string };
export type InspectionMode = "prompt" | "context" | "all" | `file-${number}`;
export type TerminalStep = {
  id: string; type: "evidence"; sceneId: "terminal"; title: string; prompt: string; next: string;
  resources: { root: string; sessions: { characterId: string; files: (SceneFile & { scope: string })[] }[] };
};
export type CommitResource = { file: SceneFile; addedLine: string; explanation: string };
export type SupportTicket = {
  key: string; title: string; status: string; reporter: string; priority?: string; description?: string;
  attachments?: Excerpt[];
  activity: { author: string; text: string }[];
};
export type Step = (
  | { id: string; type: "evidence"; sceneId?: undefined; next?: undefined; context?: string; dialogue?: DialogueLine[]; ticket?: SupportTicket; prompt: string; excerpts?: Excerpt[]; options: Evidence[] }
  | TerminalStep
  | { id: string; type: "decision"; title?: string; context?: string; fields?: string[]; requiredFields?: string[]; prompt: string; excerpts?: Excerpt[]; sections?: DecisionSection[]; hint: string; options: Fix[] }
  | { id: string; type: "resolution"; resources?: { commit: CommitResource }; review?: ReviewThread; excerpts?: Excerpt[]; debrief: string; references: { label: string; url: string }[] }
) & { scene?: Section[]; entryFeedback?: "authored" | "inline" | "continue" | "none" };
export type Scenario = {
  id: string;
  domainId: number;
  title: string;
  objectiveIds: string[];
  senderId: string;
  characterIds: string[];
  difficulty: string;
  minutes: number;
  briefing: string;
  briefingScene?: Section[];
  dialogue?: DialogueLine[];
  start: string;
  steps: Step[];
};
export type Campaign = { id: string; title: string; intro: string; scenarioIds: string[] };
export type EndingArtwork = {
  file: string;
  width: number;
  height: number;
  panels: Record<string, [x: number, y: number, width: number, height: number]>;
};
export type Catalog = { bank: Bank; practiceBanks: Partial<Record<number, Bank>>; scenarios: Scenario[]; campaigns: Campaign[]; characters: { id: string; name: string; portrait: string; role?: string; intro?: string }[]; endingArtwork?: EndingArtwork };

export function correctOptions(question: Question): string[] {
  return Array.isArray(question.correct) ? question.correct : [question.correct];
}

export function recordAnswer(
  attempt: { answers: Record<string, string[]>; confirmed: string[] },
  question: Question,
  selected: string[],
): boolean {
  if (attempt.confirmed.includes(question.id) || selected.length !== correctOptions(question).length) return false;
  attempt.answers[question.id] = selected;
  attempt.confirmed.push(question.id);
  return true;
}

export function isCorrect(question: Question, selected: string[]): boolean {
  const answer = new Set(selected);
  const expected = correctOptions(question);
  return answer.size === expected.length && expected.every(id => answer.has(id));
}

export function answerFeedback(question: Question, selected: string[]):
  { explanation: string } | { mistakes: Option[]; correctAnswers: Option[] } {
  if (isCorrect(question, selected)) return { explanation: question.explanation };
  const expected = correctOptions(question);
  return {
    mistakes: question.options.filter(option => selected.includes(option.id) && !expected.includes(option.id)),
    correctAnswers: question.options.filter(option => expected.includes(option.id)),
  };
}

function requireText(value: unknown, label: string) {
  if (typeof value !== "string" || !value.trim()) throw new Error(`Missing ${label}`);
}

export function validateBank(bank: Bank, { requireObjectiveDocs = true } = {}) {
  const questionIds = new Set<string>();
  for (const [id, topic] of Object.entries(bank.taskStatements)) {
    requireText(topic.title, `title for ${id}`);
    if ((requireObjectiveDocs || topic.docs !== undefined) && new URL(topic.docs ?? "").protocol !== "https:") {
      throw new Error(`Invalid docs link for ${id}`);
    }
  }
  for (const question of bank.questions) {
    requireText(question.id, "question ID");
    if (questionIds.has(question.id) || !Object.hasOwn(bank.taskStatements, question.task)) {
      throw new Error(`Duplicate question or unknown topic for ${question.id}`);
    }
    if (!Object.hasOwn(bank.scenarios, question.scenario)) throw new Error(`Unknown bank scenario in ${question.id}`);
    questionIds.add(question.id);
    requireText(question.stem, `stem for ${question.id}`);
    requireText(question.explanation, `explanation for ${question.id}`);
    const options = new Set(question.options.map(option => option.id));
    const correct = correctOptions(question);
    if (options.size < 2 || options.size !== question.options.length ||
        !correct.length || new Set(correct).size !== correct.length || correct.some(id => !options.has(id))) {
      throw new Error(`Invalid option or answer in ${question.id}`);
    }
    for (const option of question.options) {
      requireText(option.id, `option ID for ${question.id}`);
      requireText(option.text, `option text for ${question.id}`);
      requireText(option.why, `option explanation for ${question.id}`);
    }
  }
}

export function practiceScore(questions: Question[], answers: Record<string, string[]>) {
  const objectives: Record<string, { right: number; count: number }> = {};
  let total = 0;
  for (const question of questions) {
    const objective = objectives[question.task] ??= { right: 0, count: 0 };
    objective.count++;
    if (isCorrect(question, answers[question.id] ?? [])) {
      objective.right++;
      total++;
    }
  }
  return { total, objectives };
}
