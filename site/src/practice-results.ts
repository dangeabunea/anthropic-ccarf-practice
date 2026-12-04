import type { PracticeAttempt } from "./practice.ts";
import type { Question } from "./study.ts";
import { correctOptions, isCorrect } from "./study.ts";

export type DomainId = 1 | 2 | 3 | 4 | 5;
export type QuestionResult = { objective: string; selected: string[]; correct: boolean };
export type PracticeScore = { correct: number; total: number };
export type DomainResult = {
  completedAt: string;
  score: PracticeScore;
  questions: Record<string, QuestionResult>;
};
type GuideResults = { domains: Record<DomainId, DomainResult | null> };
export type PracticeResults = { version: 1; guides: Record<string, GuideResults> };
type FailureReason = "invalid-attempt" | "invalid-storage" | "unsupported-version" | "storage-unavailable";
type Failure = { success: false; reason: FailureReason };
export type SaveResult = { success: true } | Failure;
export interface PracticeResultsService {
  getAll(): PracticeResults;
  getDomain(domain: number, guideVersion?: string): DomainResult | null;
  getAvailableGuideVersions(): string[];
  saveCompletedAttempt(domain: number, questions: readonly Question[], attempt: PracticeAttempt): SaveResult;
  clearDomain(domain: number, guideVersion?: string): SaveResult;
  clearAll(): SaveResult;
}

type Dependencies = {
  guideVersion: string;
  storage: () => Pick<Storage, "getItem" | "setItem" | "removeItem">;
  validate: (value: unknown) => boolean;
  now?: () => Date;
  warn?: (message: string) => void;
};
const key = "ccarf.practiceResults";
const empty = (): PracticeResults => ({ version: 1, guides: {} });
const isDomain = (id: number): id is DomainId => Number.isInteger(id) && id >= 1 && id <= 5;

function buildResult(domain: DomainId, questions: readonly Question[], attempt: PracticeAttempt,
  completedAt: string): DomainResult | null {
  const total = questions.length;
  const confirmed = new Set(attempt.confirmed);
  if (!total || attempt.confirmed.length !== total || confirmed.size !== total ||
    Object.keys(attempt.answers).length !== total) return null;
  const results = new Map<string, QuestionResult>();
  let correct = 0;
  for (const question of questions) {
    const selected = attempt.answers[question.id];
    if (!confirmed.has(question.id) || results.has(question.id) || !question.task.startsWith(`${domain}.`) ||
      !Array.isArray(selected) || selected.length !== correctOptions(question).length ||
      new Set(selected).size !== selected.length ||
      !selected.every(id => question.options.some(option => option.id === id))) return null;
    const right = isCorrect(question, selected);
    if (right) correct++;
    results.set(question.id, { objective: question.task, selected: [...selected], correct: right });
  }
  return { completedAt, score: { correct, total }, questions: Object.fromEntries(results) };
}

// Historical results can outlive the question bank. Check their internal
// consistency without applying today's answer keys to earlier submissions.
function consistent(data: PracticeResults) {
  return Object.values(data.guides).every(guide => Object.entries(guide.domains).every(([id, result]) => {
    if (!result) return true;
    const date = new Date(result.completedAt);
    const timestamp = result.completedAt.includes(".")
      ? result.completedAt : result.completedAt.replace(/Z$/, ".000Z");
    const questions = Object.values(result.questions);
    return Number.isFinite(date.getTime()) && date.toISOString() === timestamp &&
      questions.every(q => q.objective.startsWith(`${id}.`)) &&
      result.score.total === questions.length &&
      result.score.correct === questions.filter(q => q.correct).length;
  }));
}

export function createPracticeResultsService({
  guideVersion, storage, validate, now = () => new Date(), warn = console.warn,
}: Dependencies): PracticeResultsService {
  function fail(reason: FailureReason): Failure {
    warn(`Practice results: ${reason}`);
    return { success: false, reason };
  }

  function read(): { success: true; data: PracticeResults } | Failure {
    let raw: string | null;
    try {
      raw = storage().getItem(key);
    } catch {
      return fail("storage-unavailable");
    }
    if (raw === null) return { success: true, data: empty() };
    try {
      const data = JSON.parse(raw);
      if (typeof data?.version === "number" && data.version !== 1) return fail("unsupported-version");
      if (!validate(data) || !consistent(data)) return fail("invalid-storage");
      return { success: true, data };
    } catch {
      return fail("invalid-storage");
    }
  }

  function write(data: PracticeResults): SaveResult {
    if (!validate(data) || !consistent(data)) return fail("invalid-attempt");
    try {
      storage().setItem(key, JSON.stringify(data));
      return { success: true };
    } catch {
      return fail("storage-unavailable");
    }
  }

  function getAll() {
    const result = read();
    return result.success ? result.data : empty();
  }

  return {
    getAll,
    getDomain(domain, version = guideVersion) {
      const guides = getAll().guides;
      return isDomain(domain) && Object.hasOwn(guides, version) ? guides[version].domains[domain] : null;
    },
    getAvailableGuideVersions() {
      return Object.keys(getAll().guides);
    },
    saveCompletedAttempt(domain, questions, attempt) {
      if (!isDomain(domain)) return fail("invalid-attempt");
      const result = buildResult(domain, questions, attempt, now().toISOString());
      if (!result) return fail("invalid-attempt");
      const current = read();
      if (!current.success) return current;
      const guides = current.data.guides;
      const domains: GuideResults["domains"] = Object.hasOwn(guides, guideVersion)
        ? guides[guideVersion].domains
        : { 1: null, 2: null, 3: null, 4: null, 5: null };
      domains[domain] = result;
      current.data.guides = { ...guides, [guideVersion]: { domains } };
      return write(current.data);
    },
    clearDomain(domain, version = guideVersion) {
      if (!isDomain(domain)) return fail("invalid-attempt");
      const current = read();
      if (!current.success) return current;
      const guides = current.data.guides;
      if (!Object.hasOwn(guides, version)) return { success: true };
      const domains = guides[version].domains;
      domains[domain] = null;
      if (Object.values(domains).every(result => result === null)) delete guides[version];
      return write(current.data);
    },
    clearAll() {
      try {
        storage().removeItem(key);
        return { success: true };
      } catch {
        return fail("storage-unavailable");
      }
    },
  };
}
