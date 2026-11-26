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

type Evidence = { id: string; label: string; reveal: string; next: string };
type Excerpt = { label: string; text: string };
type DialogueLine = { characterId: string; text: string };
export type ReviewThread = {
  pullRequest: number; file: string; line: number; code: string;
  bot: string; severity: "low" | "medium" | "high"; message: string; reply: DialogueLine;
};
type Fix = { id: string; label: string; consequence: string } & (
  { correct: true; next: string } | { correct: false; retry: string; mistakeDebrief: string }
);
export type Step =
  | { id: string; type: "evidence"; sceneId?: undefined; next?: undefined; prompt: string; excerpts?: Excerpt[]; options: Evidence[] }
  | { id: string; type: "evidence"; sceneId: "terminal"; next: string; prompt: string; excerpts?: Excerpt[]; options?: Evidence[] }
  | { id: string; type: "decision"; prompt: string; excerpts?: Excerpt[]; hint: string; options: Fix[] }
  | { id: string; type: "resolution"; review?: ReviewThread; debrief: string; references: { label: string; url: string }[] };
export type TerminalWorkspace = {
  root: string;
  projectInstructions: string;
  commitExplanation: string;
  files: { path: string; text: string }[];
  sessions: { characterId: string; memoryPath: string; excerpt: string }[];
  steps: { id: string; title: string; sceneId: string; path?: string; addedLine?: string; prompt?: string; sessions?: boolean }[];
};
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
  dialogue?: DialogueLine[];
  terminal?: TerminalWorkspace;
  start: string;
  steps: Step[];
};
export type Campaign = { id: string; title: string; intro: string; scenarioIds: string[] };
export type Catalog = { bank: Bank; practiceBanks: Partial<Record<number, Bank>>; scenarios: Scenario[]; campaigns: Campaign[]; characters: { id: string; name: string; portrait: string; role?: string; intro?: string }[] };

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
