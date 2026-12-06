import type { Question } from "./lesson";
import { AGAIN_B, AGAIN_W, againGradB } from "./joint-again.ts";
import { partialLogLossBJoint } from "./joint-step.ts";

export const WITHROW_KEY = "atlas.withrow.v1";

/** Chapter 21's start. w stays put so this chapter only changes who is in ∂L/∂b. */
export const WITH_W = AGAIN_W;
export const WITH_B = AGAIN_B;

const cutoff = { x: 3, label: 1 } as const;

/** Training rows plus unseen (3, 1). The step in chapter 21 used the training rows only. */
export function gradWithCutoff(): number {
  return againGradB() + partialLogLossBJoint(cutoff, WITH_W, WITH_B);
}

export function taughtGradWithCutoff(): number {
  return Math.round(gradWithCutoff() * 100) / 100;
}

export const withRowStations = ["sum", "sign", "size", "who", "win"] as const;

export const withRowQuestions: Question[] = [
  {
    label: "∂L/∂b with (3, 1)",
    setup: "Stay at w = 1.13, b = 0.94. Training ∂L/∂b ≈ 0.51. The cutoff row’s own ∂L/∂b ≈ −0.28. Add them.",
    prompt: "Combined ∂L/∂b, rounded to hundredths?",
    answer: "0.23",
    idea: "0.51 + (−0.28) = 0.23. Chapter 21 stepped on 0.51 and left this row out.",
    options: [
      { id: "0.23", text: "0.23" },
      { id: "0.51", text: "0.51" },
      { id: "-0.28", text: "−0.28" },
      { id: "0.79", text: "0.79" },
    ],
  },
  {
    label: "sign of the new total",
    prompt: "The combined ∂L/∂b is positive. One descent step on b does what?",
    answer: "down",
    idea: "Positive still means b falls. Counting the cutoff row did not flip the sign.",
    options: [
      { id: "down", text: "Lowers b" },
      { id: "up", text: "Raises b" },
      { id: "same", text: "Leaves b at 0.94" },
      { id: "w", text: "Changes w instead" },
    ],
  },
  {
    label: "versus 0.51",
    prompt: "Compared with the training-only gradient, this total is?",
    answer: "smaller",
    idea: "A negative partial shrinks a positive sum. 0.23 is closer to zero than 0.51, so the step will be shorter.",
    options: [
      { id: "smaller", text: "Smaller" },
      { id: "larger", text: "Larger" },
      { id: "same", text: "The same" },
      { id: "flip", text: "The opposite sign" },
    ],
  },
  {
    label: "what changed",
    prompt: "What is new about this gradient?",
    answer: "in",
    idea: "(3, 1) is inside the sum that will move b. Chapter 21 scored that row only after the step.",
    options: [
      { id: "in", text: "(3, 1) is inside the sum" },
      { id: "lr", text: "The learning rate changed" },
      { id: "w0", text: "w was set to 0" },
      { id: "flip", text: "The label at x = 3 flipped" },
    ],
  },
  {
    label: "who still wins",
    prompt: "Does (3, 1) now set the sign of ∂L/∂b?",
    answer: "no",
    idea: "−0.28 does not cancel +0.51. The row is counted, and the training rows still win.",
    options: [
      { id: "no", text: "No — the total stays positive" },
      { id: "yes", text: "Yes — the total is now negative" },
      { id: "zero", text: "The total is exactly 0" },
      { id: "w", text: "Only if w changes" },
    ],
  },
];

export type WithRowRun = {
  sessionId: string;
  startedAt: number;
  answers: string[];
  choice: string | null;
  revealed: boolean;
  completedAt: number | null;
};

export function freshWithRow(): WithRowRun {
  return {
    sessionId: crypto.randomUUID(),
    startedAt: Date.now(),
    answers: [],
    choice: null,
    revealed: false,
    completedAt: null,
  };
}

export function parseWithRow(raw: string | null): WithRowRun | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as WithRowRun;
    if (!parsed.sessionId || !Array.isArray(parsed.answers)) return null;
    if (parsed.answers.length > withRowQuestions.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function withRowCleared(run: WithRowRun): number {
  return run.answers.filter((choice, index) => choice === withRowQuestions[index]?.answer).length;
}

export function withRowMisses(run: WithRowRun): string[] {
  return run.answers.flatMap((choice, index) => {
    const question = withRowQuestions[index];
    if (!question || choice === question.answer) return [];
    return [question.label ?? question.prompt];
  });
}

export function withRowReply(run: WithRowRun): string {
  const misses = withRowMisses(run);
  const link = "https://atlas.brohammad.tech/classical/with-row";
  if (misses.length === 0) return `tried the count-the-cutoff unit. cleared it.\n${link}`;
  return `tried the count-the-cutoff unit. got these wrong: ${misses.join(", ")}.\n${link}`;
}