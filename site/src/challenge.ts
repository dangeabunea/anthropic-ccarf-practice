import type { Section } from "./challenge-scene.ts";
import type { CommitResource, Excerpt, InspectionMode, ReviewThread, Scenario, Step } from "./study.js";

type Mistake = {
  stepId: string;
  optionId: string;
  label: string;
  consequence: string;
  mistakeDebrief: string;
};

type Feedback = {
  kind: "evidence" | "correct" | "incorrect";
  text?: string;
};

export type Debrief = {
  scene?: Section[];
  consequence: string;
  debrief: string;
  references: { label: string; url: string }[];
  mistakes: Mistake[];
  excerpts?: Excerpt[];
  review?: ReviewThread;
  commit?: CommitResource;
};

type Attempt = {
  scenario: Scenario;
  step: Step;
  phase: "briefing" | "choices" | "finding" | "recovery" | "resolved";
  feedback?: Feedback;
  hinted: Set<string>;
  mistakes: Mistake[];
  sessionId: string;
  inspectionMode: InspectionMode;
  sessions: Map<string, InspectionMode>;
};

function stepById(scenario: Scenario, id: string): Step {
  const step = scenario.steps.find(step => step.id === id);
  if (!step) throw new Error(`Missing step ${id} in ${scenario.id}`);
  return step;
}

export class ChallengeVisit {
  readonly read = new Set<string>();
  readonly archive = new Map<string, Debrief>();
  attempt?: Attempt;

  open(scenario: Scenario) {
    const step = stepById(scenario, scenario.start);
    this.attempt = {
      scenario, step, phase: "briefing",
      hinted: new Set(), mistakes: [],
      sessionId: step.type === "evidence" && step.sceneId === "terminal" ? step.resources.sessions[0].characterId : "",
      inspectionMode: "prompt", sessions: new Map(),
    };
    this.read.add(scenario.id);
  }

  leave() {
    this.attempt = undefined;
  }

  begin() {
    if (this.attempt?.phase === "briefing") this.attempt.phase = "choices";
  }

  private inspection() {
    const attempt = this.attempt;
    if (attempt?.phase === "choices" && attempt.step.type === "evidence" && attempt.step.sceneId === "terminal") return attempt;
  }

  selectSession(id: string) {
    const attempt = this.inspection();
    if (attempt?.step.type !== "evidence" || attempt.step.sceneId !== "terminal" || !attempt.step.resources.sessions.some(session => session.characterId === id)) return;
    attempt.sessionId = id;
    attempt.inspectionMode = attempt.sessions.get(id) ?? "prompt";
  }

  inspect(mode: string) {
    const attempt = this.inspection();
    if (attempt?.step.type !== "evidence" || attempt.step.sceneId !== "terminal") return;
    const files = attempt.step.resources.sessions.find(s => s.characterId === attempt.sessionId)?.files;
    const current = attempt.inspectionMode;
    if (mode === "context" || (mode === "all" && current !== "prompt") ||
        (/^file-(0|[1-9]\d*)$/.test(mode) && files?.[Number(mode.slice(5))] && (current === "all" || current.startsWith("file-")))) {
      attempt.inspectionMode = mode as InspectionMode;
      attempt.sessions.set(attempt.sessionId, attempt.inspectionMode);
    }
  }

  finishInspection() {
    const attempt = this.inspection();
    if (attempt?.step.type === "evidence" && attempt.step.next) {
      attempt.step = stepById(attempt.scenario, attempt.step.next);
    }
  }

  advance() {
    if (this.attempt?.phase !== "finding") return;
    this.attempt.phase = "choices";
    this.attempt.feedback = undefined;
  }

  selectFields(selected: string[]) {
    const step = this.attempt?.step;
    if (step?.type !== "decision" || !step.requiredFields) return;
    const correct = selected.length === step.requiredFields.length && step.requiredFields.every(field => selected.includes(field));
    const outcome = step.options.find(option => option.correct === correct);
    if (outcome) this.choose(outcome.id);
  }

  choose(optionId: string) {
    const attempt = this.attempt;
    if (attempt?.phase !== "choices") return;
    const { step, scenario } = attempt;
    if (step.type === "evidence") {
      if (step.sceneId === "terminal") return;
      const option = step.options.find(option => option.id === optionId);
      if (!option) return;
      attempt.feedback = option.reveal ? { kind: "evidence", text: option.reveal } : undefined;
      if (option.next !== step.id) {
        const next = stepById(scenario, option.next);
        if (next.type === "resolution") {
          this.resolve(attempt, next, option.reveal ?? "");
          return;
        }
        attempt.step = next;
        if (attempt.step.type === "evidence" && attempt.step.sceneId === "terminal") {
          attempt.sessionId = attempt.step.resources.sessions[0].characterId;
          attempt.inspectionMode = "prompt";
          attempt.sessions.clear();
        }
        attempt.phase = option.reveal ? "finding" : "choices";
      }
      return;
    }
    if (step.type !== "decision") return;
    const option = step.options.find(option => option.id === optionId);
    if (!option) return;
    if (option.correct === false) {
      attempt.feedback = { kind: "incorrect", text: option.consequence };
      attempt.phase = "recovery";
      if (!attempt.mistakes.some(mistake => mistake.stepId === step.id && mistake.optionId === option.id)) {
        attempt.mistakes.push({
          stepId: step.id, optionId: option.id, label: option.label,
          consequence: option.consequence, mistakeDebrief: option.mistakeDebrief,
        });
      }
      return;
    }
    const next = stepById(scenario, option.next);
    attempt.step = next;
    if (next.type === "decision" || (next.type === "evidence" && !next.sceneId)) {
      const mode = next.entryFeedback ?? (next.context ? "authored" : next.type === "decision" ? "continue" : "inline");
      attempt.feedback = mode === "none" ? undefined : { kind: "correct", text: mode === "authored" ? undefined : option.consequence };
      attempt.phase = mode === "continue" ? "finding" : "choices";
      return;
    }
    if (next.type !== "resolution") throw new Error(`Invalid decision target in ${scenario.id}`);
    attempt.feedback = { kind: "correct", text: option.consequence };
    this.resolve(attempt, next, option.consequence);
  }

  private resolve(attempt: Attempt, step: Extract<Step, { type: "resolution" }>, consequence: string) {
    attempt.step = step;
    attempt.phase = "resolved";
    this.archive.set(attempt.scenario.id, {
      scene: step.scene, consequence, debrief: step.debrief, review: step.review, commit: step.resources?.commit,
      excerpts: step.excerpts, references: step.references, mistakes: [...attempt.mistakes],
    });
  }

  showHint() {
    if (this.attempt?.phase === "recovery") this.attempt.hinted.add(this.attempt.step.id);
  }

  retry() {
    if (this.attempt?.phase !== "recovery") return;
    this.attempt.phase = "choices";
    this.attempt.feedback = undefined;
  }
}
