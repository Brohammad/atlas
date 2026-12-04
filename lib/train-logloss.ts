import type { Question } from "./lesson";
import { taughtLogLoss } from "./log-loss.ts";
import { taughtProbability } from "./sigmoid.ts";
import { trainPoints, type ThresholdPoint } from "./threshold.ts";

export const TRAINLOGLOSS_KEY = "atlas.trainlogloss.v1";

export function pointLogLoss(point: ThresholdPoint): number {
  const p = taughtProbability(point.x);
  return taughtLogLoss(point.label, p);
}

export function sumTrainingLogLoss(points: readonly ThresholdPoint[] = trainPoints): number {
  const total = points.reduce((sum, point) => sum + pointLogLoss(point), 0);
  return Math.round(total * 100) / 100;
}

export const trainLogLossStations = ["p1", "p4", "sum", "peak", "goal"] as const;

export const trainLogLossQuestions: Question[] = [
  {
    label: "point (1, 0)",
    setup: "Training table from chapter 1. Soft p = σ(x − 3) on each row.",
    prompt: "One-point log loss at (1, 0), rounded to hundredths?",
    answer: "0.13",
    idea: "p is about 0.12, so −log(1 − p) is about 0.13. 0.31 is the loss on (2, 0) and (4, 1).",
    options: [
      { id: "0.13", text: "0.13" },
      { id: "0.31", text: "0.31" },
      { id: "0.88", text: "0.88" },
      { id: "0.27", text: "0.27" },
    ],
  },
  {
    label: "point (4, 1)",
    prompt: "One-point log loss at (4, 1)?",
    answer: "0.31",
    idea: "p = 0.73 and y = 1, so −log p is about 0.31. The negatives at x = 1 and x = 5 are cheaper at 0.13.",
    options: [
      { id: "0.31", text: "0.31" },
      { id: "0.13", text: "0.13" },
      { id: "0.73", text: "0.73" },
      { id: "0.88", text: "0.88" },
    ],
  },
  {
    label: "sum on training",
    prompt: "Add the four one-point losses. Total training log loss?",
    answer: "0.88",
    idea: "0.13 + 0.31 + 0.31 + 0.13 = 0.88. The sum is the objective, not the mean accuracy from chapter 3.",
    options: [
      { id: "0.88", text: "0.88" },
      { id: "1.24", text: "1.24" },
      { id: "0.31", text: "0.31" },
      { id: "0.5", text: "0.5" },
    ],
  },
  {
    label: "largest single loss",
    prompt: "What is the largest one-point loss on the training table?",
    answer: "0.31",
    idea: "Both (2, 0) and (4, 1) hit 0.31. x = 1 and x = 5 sit at 0.13. Zero would need perfect probabilities.",
    options: [
      { id: "0.31", text: "0.31" },
      { id: "0.13", text: "0.13" },
      { id: "0.88", text: "0.88" },
      { id: "0", text: "0" },
    ],
  },
  {
    label: "what training minimizes",
    prompt: "Lowering the training log loss sum mainly pushes what?",
    answer: "p-to-y",
    idea: "Each row wants p near y. Threshold accuracy alone is a different score. Leakage is a regression failure.",
    options: [
      { id: "p-to-y", text: "Soft p on each point toward its label" },
      { id: "acc-only", text: "Hard accuracy only, ignoring p" },
      { id: "leak", text: "Target leakage into features" },
      { id: "f1-only", text: "F1 at one fixed threshold only" },
    ],
  },
];

export type TrainLogLossRun = {
  sessionId: string;
  startedAt: number;
  answers: string[];
  choice: string | null;
  revealed: boolean;
  completedAt: number | null;
};

export function freshTrainLogLoss(): TrainLogLossRun {
  return {
    sessionId: crypto.randomUUID(),
    startedAt: Date.now(),
    answers: [],
    choice: null,
    revealed: false,
    completedAt: null,
  };
}

export function parseTrainLogLoss(raw: string | null): TrainLogLossRun | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as TrainLogLossRun;
    if (!parsed.sessionId || !Array.isArray(parsed.answers)) return null;
    if (parsed.answers.length > trainLogLossQuestions.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function trainLogLossCleared(run: TrainLogLossRun): number {
  return run.answers.filter((choice, index) => choice === trainLogLossQuestions[index]?.answer).length;
}

export function trainLogLossMisses(run: TrainLogLossRun): string[] {
  return run.answers.flatMap((choice, index) => {
    const question = trainLogLossQuestions[index];
    if (!question || choice === question.answer) return [];
    return [question.label ?? question.prompt];
  });
}

export function trainLogLossReply(run: TrainLogLossRun): string {
  const misses = trainLogLossMisses(run);
  const link = "https://atlas.brohammad.tech/classical/train-logloss";
  if (misses.length === 0) return `tried the training log loss unit. cleared it.\n${link}`;
  return `tried the training log loss unit. got these wrong: ${misses.join(", ")}.\n${link}`;
}

export function rowSummary(point: ThresholdPoint): string {
  const p = taughtProbability(point.x);
  return `(${point.x}, ${point.label}): p = ${p}, loss = ${pointLogLoss(point)}`;
}