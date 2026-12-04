import type { Question } from "./lesson";
import { trainPoints, predictThreshold, type ThresholdPoint } from "./threshold.ts";

export const ACCURACY_KEY = "atlas.accuracy.v1";

/** Nine negatives at x = 1 and one positive at x = 4. Not the training table. */
export const servePoints: ThresholdPoint[] = [
  ...Array.from({ length: 9 }, () => ({ x: 1, label: 0 as const })),
  { x: 4, label: 1 },
];

export function correctCount(threshold: number, points: readonly ThresholdPoint[]): number {
  return points.reduce((count, point) => {
    return predictThreshold(point.x, threshold) === point.label ? count + 1 : count;
  }, 0);
}

export function accuracyPercent(threshold: number, points: readonly ThresholdPoint[]): number {
  if (points.length === 0) return 0;
  return Math.round((correctCount(threshold, points) / points.length) * 100);
}

export function alwaysZeroAccuracy(points: readonly ThresholdPoint[]): number {
  const correct = points.filter((point) => point.label === 0).length;
  return Math.round((correct / points.length) * 100);
}

export const accuracyStations = ["train-3", "train-2", "serve", "always0", "cost"] as const;

export const accuracyQuestions: Question[] = [
  {
    label: "training accuracy at T = 3",
    setup: "Accuracy is correct predictions ÷ all points. Training table from chapter 1.",
    prompt: "Percent correct on training at threshold 3?",
    answer: "100",
    idea: "All four training points are correct at T = 3. Seventy-five belongs to T = 2. Ninety is the always-zero shortcut on the serve batch, not training.",
    options: [
      { id: "100", text: "100%" },
      { id: "75", text: "75%" },
      { id: "90", text: "90%" },
      { id: "50", text: "50%" },
    ],
  },
  {
    label: "training accuracy at T = 2",
    prompt: "Percent correct on training at threshold 2?",
    answer: "75",
    idea: "One false positive on (2, 0). Three of four are correct. One hundred is T = 3 on training.",
    options: [
      { id: "75", text: "75%" },
      { id: "100", text: "100%" },
      { id: "50", text: "50%" },
      { id: "25", text: "25%" },
    ],
  },
  {
    label: "serve batch at T = 3",
    setup: "Serve batch: nine points (1, 0) and one point (4, 1). Threshold 3.",
    prompt: "Percent correct on this batch?",
    answer: "100",
    idea: "Every negative stays at 0. The single positive at x = 4 predicts 1. Ten of ten are correct.",
    options: [
      { id: "100", text: "100%" },
      { id: "90", text: "90%" },
      { id: "80", text: "80%" },
      { id: "10", text: "10%" },
    ],
  },
  {
    label: "always predict 0",
    setup: "Same serve batch. A model always predicts 0.",
    prompt: "Percent correct?",
    answer: "90",
    idea: "Nine negatives are correct. The one positive is wrong. That is ninety percent accuracy with zero recall on the rare class.",
    options: [
      { id: "90", text: "90%" },
      { id: "100", text: "100%" },
      { id: "10", text: "10%" },
      { id: "0", text: "0%" },
    ],
  },
  {
    label: "the cost",
    prompt: "High accuracy on an imbalanced batch by always predicting 0 mainly hides which failure?",
    answer: "miss-pos",
    idea: "You never raise a false alarm on negatives, but you never find the positive. Missing the rare label is the hidden cost. Target leakage is a regression failure, not this rule.",
    options: [
      { id: "miss-pos", text: "Missing the rare positive label" },
      { id: "fp", text: "Extra false positives only" },
      { id: "leak", text: "Target leakage" },
      { id: "scale", text: "Feature scale only" },
    ],
  },
];

export type AccuracyRun = {
  sessionId: string;
  startedAt: number;
  answers: string[];
  choice: string | null;
  revealed: boolean;
  completedAt: number | null;
};

export function freshAccuracy(): AccuracyRun {
  return {
    sessionId: crypto.randomUUID(),
    startedAt: Date.now(),
    answers: [],
    choice: null,
    revealed: false,
    completedAt: null,
  };
}

export function parseAccuracy(raw: string | null): AccuracyRun | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as AccuracyRun;
    if (!parsed.sessionId || !Array.isArray(parsed.answers)) return null;
    if (parsed.answers.length > accuracyQuestions.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function accuracyCleared(run: AccuracyRun): number {
  return run.answers.filter((choice, index) => choice === accuracyQuestions[index]?.answer).length;
}

export function accuracyMisses(run: AccuracyRun): string[] {
  return run.answers.flatMap((choice, index) => {
    const question = accuracyQuestions[index];
    if (!question || choice === question.answer) return [];
    return [question.label ?? question.prompt];
  });
}

export function accuracyReply(run: AccuracyRun): string {
  const misses = accuracyMisses(run);
  const link = "https://atlas.brohammad.tech/classical/accuracy";
  if (misses.length === 0) return `tried the accuracy unit. cleared it.\n${link}`;
  return `tried the accuracy unit. got these wrong: ${misses.join(", ")}.\n${link}`;
}