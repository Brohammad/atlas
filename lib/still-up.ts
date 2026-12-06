import type { Question } from "./lesson";
import { FLIP_B } from "./flip-score.ts";
import { VISIBLE_COPIES } from "./flip-step.ts";
import { gradTrainingB, partialLogLossBJoint } from "./joint-step.ts";
import { WORKED_LOG_LR } from "./log-step.ts";
import { WITH_W } from "./with-row.ts";

export const STILLUP_KEY = "atlas.stillup.v1";

/** Chapter 27 landed here. The next step starts from this bias, not from 0.94. */
export const STILL_B = FLIP_B;

const cutoff = { x: 3, label: 1 } as const;

/**
 * Three-copy ∂L/∂b recomputed at a new bias. w stays at 1.13.
 * Round this raw total. Already-rounded pieces can disagree with it:
 * at b = 0.97 they are about 0.53 and −0.27, and 0.53 + 3×(−0.27) = −0.28,
 * while the raw total rounds to −0.30. The step below uses the raw total.
 */
export function gradThreeAt(bias: number): number {
  return gradTrainingB(WITH_W, bias) + VISIBLE_COPIES * partialLogLossBJoint(cutoff, WITH_W, bias);
}

export function taughtThreeAt(bias: number): number {
  return Math.round(gradThreeAt(bias) * 100) / 100;
}

/** b ← b − η × (unrounded three-copy gradient), then round to hundredths. */
export function biasAfterThree(bias: number, lr: number = WORKED_LOG_LR): number {
  return Math.round((bias - lr * gradThreeAt(bias)) * 100) / 100;
}

export const stillUpStations = ["grad", "sign", "b", "size", "why"] as const;

export const stillUpQuestions: Question[] = [
  {
    label: "recomputed gradient",
    setup: "w stays 1.13. Chapter 27 left b at 0.97. Recompute ∂L/∂b with the same three copies of (3, 1).",
    prompt: "Three-copy ∂L/∂b at b = 0.97, rounded to hundredths?",
    answer: "-0.30",
    idea: "The unrounded total is about −0.296, which rounds to −0.30. It shrank from −0.33 and stayed negative.",
    options: [
      { id: "-0.30", text: "−0.30" },
      { id: "-0.33", text: "−0.33" },
      { id: "0", text: "0" },
      { id: "0.30", text: "0.30" },
    ],
  },
  {
    label: "direction",
    prompt: "This gradient does what to the next step on b?",
    answer: "up",
    idea: "Negative means b − η × (negative) raises b. The first rise did not finish the job.",
    options: [
      { id: "up", text: "Raises b again" },
      { id: "down", text: "Lowers b" },
      { id: "stop", text: "Leaves b at 0.97" },
      { id: "w", text: "Raises w instead" },
    ],
  },
  {
    label: "new b",
    prompt: "b ← b − 0.1 × ∂L/∂b from 0.97. New b?",
    answer: "1.00",
    idea: "0.97 − 0.1×(−0.30) = 1.00. The unrounded step rounds to the same hundredth.",
    options: [
      { id: "1.00", text: "1.00" },
      { id: "0.94", text: "0.94" },
      { id: "0.97", text: "0.97" },
      { id: "1.03", text: "1.03" },
    ],
  },
  {
    label: "size of the step",
    prompt: "0.1 × 0.30 is about?",
    answer: "0.03",
    idea: "About 0.03, the same size as the step from 0.94 to 0.97. The gradient shrank only a little.",
    options: [
      { id: "0.03", text: "0.03" },
      { id: "0.30", text: "0.30" },
      { id: "0", text: "0" },
      { id: "0.97", text: "0.97" },
    ],
  },
  {
    label: "why it continues",
    prompt: "Why does b move again?",
    answer: "left",
    idea: "The three copies still pull harder than the training rows. A single step does not set ∂L/∂b to 0.",
    options: [
      { id: "left", text: "The gradient is still negative" },
      { id: "zero", text: "The gradient is already 0" },
      { id: "pos", text: "The gradient flipped positive" },
      { id: "w", text: "w changed and dragged b with it" },
    ],
  },
];

export type StillUpRun = {
  sessionId: string;
  startedAt: number;
  answers: string[];
  choice: string | null;
  revealed: boolean;
  completedAt: number | null;
};

export function freshStillUp(): StillUpRun {
  return {
    sessionId: crypto.randomUUID(),
    startedAt: Date.now(),
    answers: [],
    choice: null,
    revealed: false,
    completedAt: null,
  };
}

export function parseStillUp(raw: string | null): StillUpRun | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as StillUpRun;
    if (!parsed.sessionId || !Array.isArray(parsed.answers)) return null;
    if (parsed.answers.length > stillUpQuestions.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function stillUpCleared(run: StillUpRun): number {
  return run.answers.filter((choice, index) => choice === stillUpQuestions[index]?.answer).length;
}

export function stillUpMisses(run: StillUpRun): string[] {
  return run.answers.flatMap((choice, index) => {
    const question = stillUpQuestions[index];
    if (!question || choice === question.answer) return [];
    return [question.label ?? question.prompt];
  });
}

export function stillUpReply(run: StillUpRun): string {
  const misses = stillUpMisses(run);
  const link = "https://atlas.brohammad.tech/classical/still-up";
  if (misses.length === 0) return `tried the still-raising unit. cleared it.\n${link}`;
  return `tried the still-raising unit. got these wrong: ${misses.join(", ")}.\n${link}`;
}