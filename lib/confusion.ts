import type { Question } from "./lesson";
import { holdoutPoint, predictThreshold, trainPoints, type ThresholdPoint } from "./threshold.ts";

export const CONFUSION_KEY = "atlas.confusion.v1";

export type ConfusionCounts = { tp: number; fp: number; fn: number; tn: number };

export function confusionCounts(threshold: number, points: readonly ThresholdPoint[] = trainPoints): ConfusionCounts {
  const counts: ConfusionCounts = { tp: 0, fp: 0, fn: 0, tn: 0 };
  for (const point of points) {
    const pred = predictThreshold(point.x, threshold);
    if (pred === 1 && point.label === 1) counts.tp += 1;
    else if (pred === 1 && point.label === 0) counts.fp += 1;
    else if (pred === 0 && point.label === 1) counts.fn += 1;
    else counts.tn += 1;
  }
  return counts;
}

export function holdoutConfusion(threshold: number): keyof ConfusionCounts {
  const pred = predictThreshold(holdoutPoint.x, threshold);
  if (pred === 1 && holdoutPoint.label === 1) return "tp";
  if (pred === 1 && holdoutPoint.label === 0) return "fp";
  if (pred === 0 && holdoutPoint.label === 1) return "fn";
  return "tn";
}

export const confusionStations = ["tp", "tn", "fp", "fn", "holdout"] as const;

export const confusionQuestions: Question[] = [
  {
    label: "true positives at T = 3",
    setup:
      "Same rule as chapter 1: predict 1 when x ≥ T. Training points (1, 0), (2, 0), (4, 1), (5, 1). A true positive predicts 1 on label 1.",
    prompt: "At threshold 3, how many true positives on training?",
    answer: "2",
    idea: "Points (4, 1) and (5, 1) predict 1. Both labels are 1. Zero would mean no positive was caught. One would miss a positive label.",
    options: [
      { id: "2", text: "2" },
      { id: "0", text: "0" },
      { id: "1", text: "1" },
      { id: "4", text: "4" },
    ],
  },
  {
    label: "true negatives at T = 3",
    setup: "A true negative predicts 0 on label 0.",
    prompt: "At threshold 3, how many true negatives on training?",
    answer: "2",
    idea: "(1, 0) and (2, 0) predict 0. Counting false negatives here confuses the label with the prediction.",
    options: [
      { id: "2", text: "2" },
      { id: "1", text: "1" },
      { id: "0", text: "0" },
      { id: "3", text: "3" },
    ],
  },
  {
    label: "false positives at T = 2",
    setup: "Threshold 2. A false positive predicts 1 on label 0.",
    prompt: "How many false positives on training?",
    answer: "1",
    idea: "Only (2, 0) crosses to predict 1. The other negative stays at 0. Two false positives would need both negatives wrong.",
    options: [
      { id: "1", text: "1" },
      { id: "0", text: "0" },
      { id: "2", text: "2" },
      { id: "fp-train", text: "2, because both negatives predict 1" },
    ],
  },
  {
    label: "false negatives at T = 5",
    setup: "Threshold 5. A false negative predicts 0 on label 1.",
    prompt: "How many false negatives on training?",
    answer: "1",
    idea: "Point (4, 1) predicts 0 because 4 < 5. (5, 1) still predicts 1. Confusing this with a false positive swaps which label was missed.",
    options: [
      { id: "1", text: "1" },
      { id: "0", text: "0" },
      { id: "2", text: "2" },
      { id: "tn", text: "0, both positives stay correct" },
    ],
  },
  {
    label: "holdout cell",
    setup: "Holdout (3, 1) was not in training. Use threshold 3.",
    prompt: "Which confusion cell does this point land in?",
    answer: "tp",
    idea: "Prediction 1 and label 1 → true positive. It is not a true negative because the label is not 0.",
    options: [
      { id: "tp", text: "True positive" },
      { id: "tn", text: "True negative" },
      { id: "fp", text: "False positive" },
      { id: "fn", text: "False negative" },
    ],
  },
];

export type ConfusionRun = {
  sessionId: string;
  startedAt: number;
  answers: string[];
  choice: string | null;
  revealed: boolean;
  completedAt: number | null;
};

export function freshConfusion(): ConfusionRun {
  return {
    sessionId: crypto.randomUUID(),
    startedAt: Date.now(),
    answers: [],
    choice: null,
    revealed: false,
    completedAt: null,
  };
}

export function parseConfusion(raw: string | null): ConfusionRun | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as ConfusionRun;
    if (!parsed.sessionId || !Array.isArray(parsed.answers)) return null;
    if (parsed.answers.length > confusionQuestions.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function confusionCleared(run: ConfusionRun): number {
  return run.answers.filter((choice, index) => choice === confusionQuestions[index]?.answer).length;
}

export function confusionMisses(run: ConfusionRun): string[] {
  return run.answers.flatMap((choice, index) => {
    const question = confusionQuestions[index];
    if (!question || choice === question.answer) return [];
    return [question.label ?? question.prompt];
  });
}

export function confusionReply(run: ConfusionRun): string {
  const misses = confusionMisses(run);
  const link = "https://atlas.brohammad.tech/classical/confusion";
  if (misses.length === 0) return `tried the confusion matrix unit. cleared it.\n${link}`;
  return `tried the confusion matrix unit. got these wrong: ${misses.join(", ")}.\n${link}`;
}