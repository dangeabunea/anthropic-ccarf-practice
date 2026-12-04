import type { CommitResource, DialogueLine, EndingArtwork, Excerpt, Fix, ReviewThread, SupportTicket, TerminalStep } from "./study.ts";

type Action = { label: string; id: string; style?: string; value?: string } | { label: string; href: string };
export type SectionPayload = {
  heading: { text: string; level?: 2 | 3; resolved?: boolean };
  text: { text: string; heading?: string };
  question: { text: string; level?: 2 | 3 };
  dialogue: { lines: DialogueLine[] };
  excerpt: { excerpt: Excerpt };
  "support-ticket": { ticket: SupportTicket };
  "qa-case": { when: string; expected: string; actual?: string; heading?: string };
  terminal: { terminal: Pick<TerminalStep, "title" | "prompt" | "resources"> };
  choices: { options: Pick<Fix, "id" | "label" | "snippet">[] };
  "field-selection": { fields: string[]; requiredFields: string[] };
  "pull-request-review": { review: ReviewThread };
  "commit-preview": { commit: CommitResource };
  "ending-banner": { artwork?: EndingArtwork; scenarioId: string };
  outcome: { text?: string; correct?: boolean };
  "mistake-review": { mistakes?: { label: string; consequence: string; mistakeDebrief: string }[] };
  references: { references: { label: string; url: string }[] };
  feedback: { kind: "evidence" | "correct" | "incorrect" | "hint"; text?: string; level?: 2 | 3 };
  actions: { actions: Action[] };
  sender: { characterId: string };
  cast: { characterIds: string[] };
  "evidence-group": { sections: Section[] };
};
export type Section<K extends keyof SectionPayload = keyof SectionPayload> = {
  [T in K]: { type: T; focus?: boolean } & SectionPayload[T];
}[K];
