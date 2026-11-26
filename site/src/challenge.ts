import type { ReviewThread, Scenario, Step } from "./study.js";

type Mistake = {
  stepId: string;
  optionId: string;
  label: string;
  consequence: string;
  mistakeDebrief: string;
};

export type Debrief = {
  consequence: string;
  debrief: string;
  references: { label: string; url: string }[];
  mistakes: Mistake[];
  review?: ReviewThread;
};

type InspectionMode = "prompt" | "context" | "all" | "project" | "personal";
type Attempt = {
  scenario: Scenario;
  step: Step;
  phase: "briefing" | "choices" | "finding" | "recovery" | "resolved";
  message: string;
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
    this.attempt = {
      scenario, step: stepById(scenario, scenario.start), phase: "briefing",
      message: "", hinted: new Set(), mistakes: [],
      sessionId: scenario.terminal?.sessions[0]?.characterId ?? "",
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
    if (!attempt?.scenario.terminal?.sessions.some(session => session.characterId === id)) return;
    attempt.sessionId = id;
    attempt.inspectionMode = attempt.sessions.get(id) ?? "prompt";
  }

  inspect(mode: string) {
    const attempt = this.inspection();
    if (!attempt) return;
    const current = attempt.inspectionMode;
    if (mode === "context" || (mode === "all" && current !== "prompt") ||
        ((mode === "project" || mode === "personal") && ["all", "project", "personal"].includes(current))) {
      attempt.inspectionMode = mode;
      attempt.sessions.set(attempt.sessionId, mode);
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
    this.attempt.message = "";
  }

  choose(optionId: string) {
    const attempt = this.attempt;
    if (attempt?.phase !== "choices") return;
    const { step, scenario } = attempt;
    if (step.type === "evidence") {
      if (step.sceneId === "terminal") return;
      const option = step.options.find(option => option.id === optionId);
      if (!option) return;
      attempt.message = option.reveal;
      if (option.next !== step.id) {
        attempt.step = stepById(scenario, option.next);
        attempt.phase = "finding";
      }
      return;
    }
    if (step.type !== "decision") return;
    const option = step.options.find(option => option.id === optionId);
    if (!option) return;
    attempt.message = option.consequence;
    if (option.correct === false) {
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
    if (next.type === "decision") {
      attempt.phase = "finding";
      return;
    }
    if (next.type !== "resolution") throw new Error(`Invalid decision target in ${scenario.id}`);
    attempt.phase = "resolved";
    this.archive.set(scenario.id, {
      consequence: option.consequence, debrief: next.debrief, review: next.review,
      references: next.references, mistakes: [...attempt.mistakes],
    });
  }

  showHint() {
    if (this.attempt?.phase === "recovery") this.attempt.hinted.add(this.attempt.step.id);
  }

  retry() {
    if (this.attempt?.phase !== "recovery") return;
    this.attempt.phase = "choices";
    this.attempt.message = "";
  }
}
