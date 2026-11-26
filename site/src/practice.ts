import type { Question } from "./study.ts";

export type PracticeAttempt = {
  position: number;
  answers: Record<string, string[]>;
  confirmed: string[];
  finished: boolean;
};

export function createAttempt(): PracticeAttempt {
  return { position: 0, answers: {}, confirmed: [], finished: false };
}

export function advancePractice(attempt: PracticeAttempt, questions: Question[]): boolean {
  if (attempt.finished || !attempt.confirmed.includes(questions[attempt.position].id)) return false;
  if (attempt.position === questions.length - 1) attempt.finished = true;
  else attempt.position++;
  return true;
}

