import type { Question } from "./lesson";
import { taughtLogLoss } from "./log-loss.ts";
import {
  probabilityAtWeight,
  trainingLossAtWeight,
  weightAfterStep,
  WORKED_W,
} from "./log-step.ts";
import { sumTrainingLogLoss } from "./train-logloss.ts";
import { trainPoints, type ThresholdPoint } from "./threshold.ts";

export const LOGAFTER_KEY = "atlas.logafter.v1";

/** w after one chapter-10 descent step from w = 1. */
export const WORKED_WEIGHT_AFTER = weightAfterStep(WORKED_W);

export function taughtProbabilityAfterStep(x: number): number {
  return Math.round(probabilityAtWeight(x, WORKED_WEIGHT_AFTER) * 100) / 100;
}

export function pointLogLossAfterStep(point: ThresholdPoint): number {
  const p = taughtProbabilityAfterStep(point.x);
  return taughtLogLoss(point.label, p);
}

export function sumTrainingLogLossAfterStep(): number {
  return trainingLossAtWeight(WORKED_WEIGHT_AFTER);
}

export function trainingLossDrop(): number {
  return Math.round((sumTrainingLogLoss() - sumTrainingLogLossAfterStep()) * 100) / 100;
}

export const logAfterStations = ["p4", "row2", "sum", "drop", "why"] as const;

export const logAfterQuestions: Question[] = [
  {
    label: "p at (4, 1)",
    setup: `Chapter 10 left w = ${WORKED_WEIGHT_AFTER}. Model P(1 | x) = σ(w(x − 3)).`,
    prompt: "Soft p at (4, 1), rounded to hundredths?",
    answer: "0.75",
    idea: "The logit is 1.1 × (4 − 3) = 1.1, so p rises above the chapter 7 value 0.73.",
    options: [
      { id: "0.75", text: "0.75" },
      { id: "0.73", text: "0.73" },
      { id: "0.88", text: "0.88" },
      { id: "0.29", text: "0.29" },
    ],
  },
  {
    label: "point (2, 0)",
    prompt: "One-point log loss at (2, 0) with this w?",
    answer: "0.29",
    idea: "p is about 0.25, so −log(1 − p) is about 0.29 — slightly below 0.31 at w = 1.",
    options: [
      { id: "0.29", text: "0.29" },
      { id: "0.31", text: "0.31" },
      { id: "0.13", text: "0.13" },
      { id: "0.11", text: "0.11" },
    ],
  },
  {
    label: "sum on training",
    prompt: "Add the four row losses at w = 1.10. New training log loss total?",
    answer: "0.78",
    idea: "0.11 + 0.29 + 0.29 + 0.11 = 0.78. Chapter 9 had 0.88 at w = 1.",
    options: [
      { id: "0.78", text: "0.78" },
      { id: "0.88", text: "0.88" },
      { id: "0.68", text: "0.68" },
      { id: "1.1", text: "1.10" },
    ],
  },
  {
    label: "drop from chapter 9",
    prompt: "How much did the training sum fall?",
    answer: "0.1",
    idea: "0.88 − 0.78 = 0.10. 1.10 is the new weight, not the loss change.",
    options: [
      { id: "0.1", text: "0.10" },
      { id: "0.88", text: "0.88" },
      { id: "0.78", text: "0.78" },
      { id: "1.01", text: "1.01" },
    ],
  },
  {
    label: "what improved",
    prompt: "Higher w mainly did what on this training table?",
    answer: "p-toward-y",
    idea: "Negatives get lower p and positives higher p, so each −log term shrinks. Hard accuracy at T = 3 was already 100%.",
    options: [
      { id: "p-toward-y", text: "Pushed each soft p closer to its y" },
      { id: "acc-new", text: "Raised hard accuracy from 50% to 100%" },
      { id: "thresh", text: "Changed the threshold T from 3" },
      { id: "zero", text: "Set every row loss to exactly 0" },
    ],
  },
];

export type LogAfterRun = {
  sessionId: string;
  startedAt: number;
  answers: string[];
  choice: string | null;
  revealed: boolean;
  completedAt: number | null;
};

export function freshLogAfter(): LogAfterRun {
  return {
    sessionId: crypto.randomUUID(),
    startedAt: Date.now(),
    answers: [],
    choice: null,
    revealed: false,
    completedAt: null,
  };
}

export function parseLogAfter(raw: string | null): LogAfterRun | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as LogAfterRun;
    if (!parsed.sessionId || !Array.isArray(parsed.answers)) return null;
    if (parsed.answers.length > logAfterQuestions.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function logAfterCleared(run: LogAfterRun): number {
  return run.answers.filter((choice, index) => choice === logAfterQuestions[index]?.answer).length;
}

export function logAfterMisses(run: LogAfterRun): string[] {
  return run.answers.flatMap((choice, index) => {
    const question = logAfterQuestions[index];
    if (!question || choice === question.answer) return [];
    return [question.label ?? question.prompt];
  });
}

export function logAfterReply(run: LogAfterRun): string {
  const misses = logAfterMisses(run);
  const link = "https://atlas.brohammad.tech/classical/log-after";
  if (misses.length === 0) return `tried the loss after step unit. cleared it.\n${link}`;
  return `tried the loss after step unit. got these wrong: ${misses.join(", ")}.\n${link}`;
}

export function rowSummaryAfterStep(point: ThresholdPoint): string {
  const p = taughtProbabilityAfterStep(point.x);
  return `(${point.x}, ${point.label}): p = ${p}, loss = ${pointLogLossAfterStep(point)}`;
}