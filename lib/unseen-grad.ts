import type { Question } from "./lesson";
import { WORKED_WEIGHT_AFTER } from "./log-after.ts";
import { partialLogLossW, taughtGrad, taughtPartial } from "./log-step.ts";
import { unseenPoints } from "./unseen-threshold.ts";
import type { ThresholdPoint } from "./threshold.ts";

export const UNSEENGRAD_KEY = "atlas.unseengrad.v1";

export const WORKED_GRAD_WEIGHT = WORKED_WEIGHT_AFTER;

export function gradUnseenLogLoss(weight: number, points: readonly ThresholdPoint[] = unseenPoints): number {
  return points.reduce((sum, point) => sum + partialLogLossW(point, weight), 0);
}

export function taughtUnseenGrad(weight: number = WORKED_GRAD_WEIGHT): number {
  return Math.round(gradUnseenLogLoss(weight) * 100) / 100;
}

export const unseenGradStations = ["row3", "row2", "sum", "pull", "zero"] as const;

export const unseenGradQuestions: Question[] = [
  {
    label: "∂L/∂w at (3, 1)",
    setup: `Still w = ${WORKED_GRAD_WEIGHT} and P(1 | x) = σ(w(x − 3)). Unseen table from chapter 5. Per row, ∂L/∂w = (p − y)(x − 3).`,
    prompt: "At (3, 1), rounded to hundredths?",
    answer: "0",
    idea: "(p − y) is nonzero, but (3 − 3) = 0. Chapter 12’s p = 0.5 does not create any w-pull at the cutoff.",
    options: [
      { id: "0", text: "0.00" },
      { id: "-0.25", text: "−0.25" },
      { id: "-0.5", text: "−0.50" },
      { id: "0.69", text: "0.69" },
    ],
  },
  {
    label: "∂L/∂w at (2, 0)",
    prompt: "At (2, 0) on the unseen table?",
    answer: "-0.25",
    idea: "p is about 0.25 and y = 0, so (p − y) is positive. Multiply by (2 − 3) = −1.",
    options: [
      { id: "-0.25", text: "−0.25" },
      { id: "0.25", text: "0.25" },
      { id: "0", text: "0.00" },
      { id: "-0.69", text: "−0.69" },
    ],
  },
  {
    label: "∂L/∂w on unseen",
    prompt: "Add the four unseen rows. Total ∂L/∂w?",
    answer: "-0.4",
    idea: "Negatives from x = 2, 6, and 7; zero at x = 3. Sum about −0.40.",
    options: [
      { id: "-0.4", text: "−0.40" },
      { id: "-0.9", text: "−0.90" },
      { id: "0.4", text: "0.40" },
      { id: "-1.01", text: "−1.01" },
    ],
  },
  {
    label: "training vs unseen pull",
    setup: `Training ∂L/∂w at this w is about ${taughtGrad(WORKED_GRAD_WEIGHT)}.`,
    prompt: "Which table’s gradient has larger magnitude right now?",
    answer: "train",
    idea: "|−0.90| > |−0.40|. A step fit only on training rows pushes w harder than the unseen sum alone.",
    options: [
      { id: "train", text: "Training table" },
      { id: "unseen", text: "Unseen table" },
      { id: "same", text: "Same magnitude" },
      { id: "none", text: "Neither — both are zero" },
    ],
  },
  {
    label: "why (3, 1) is flat",
    prompt: "Why can raising w not lower the chapter 12 loss at (3, 1)?",
    answer: "factor",
    idea: "∂L/∂w needs (x − 3). At x = 3 that factor is zero, so w never enters the derivative for that row.",
    options: [
      { id: "factor", text: "(x − 3) is zero, so ∂L/∂w is zero there" },
      { id: "sig", text: "σ(w · 0) is undefined" },
      { id: "y0", text: "The label is treated as 0" },
      { id: "leak", text: "Unseen rows are excluded from σ" },
    ],
  },
];

export type UnseenGradRun = {
  sessionId: string;
  startedAt: number;
  answers: string[];
  choice: string | null;
  revealed: boolean;
  completedAt: number | null;
};

export function freshUnseenGrad(): UnseenGradRun {
  return {
    sessionId: crypto.randomUUID(),
    startedAt: Date.now(),
    answers: [],
    choice: null,
    revealed: false,
    completedAt: null,
  };
}

export function parseUnseenGrad(raw: string | null): UnseenGradRun | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as UnseenGradRun;
    if (!parsed.sessionId || !Array.isArray(parsed.answers)) return null;
    if (parsed.answers.length > unseenGradQuestions.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function unseenGradCleared(run: UnseenGradRun): number {
  return run.answers.filter((choice, index) => choice === unseenGradQuestions[index]?.answer).length;
}

export function unseenGradMisses(run: UnseenGradRun): string[] {
  return run.answers.flatMap((choice, index) => {
    const question = unseenGradQuestions[index];
    if (!question || choice === question.answer) return [];
    return [question.label ?? question.prompt];
  });
}

export function unseenGradReply(run: UnseenGradRun): string {
  const misses = unseenGradMisses(run);
  const link = "https://atlas.brohammad.tech/classical/unseen-grad";
  if (misses.length === 0) return `tried the unseen gradient unit. cleared it.\n${link}`;
  return `tried the unseen gradient unit. got these wrong: ${misses.join(", ")}.\n${link}`;
}