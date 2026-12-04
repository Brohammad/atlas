import type { Question } from "./lesson";
import { confusionCounts, type ConfusionCounts } from "./confusion.ts";

export const PRECISION_KEY = "atlas.precision.v1";

export function precision(counts: ConfusionCounts): number {
  const denom = counts.tp + counts.fp;
  if (denom === 0) return 1;
  return counts.tp / denom;
}

export function recall(counts: ConfusionCounts): number {
  const denom = counts.tp + counts.fn;
  if (denom === 0) return 1;
  return counts.tp / denom;
}

export function formatFraction(num: number, den: number): string {
  return `${num}/${den}`;
}

export const precisionStations = ["p2", "r2", "r5", "p5", "compare"] as const;

export const precisionQuestions: Question[] = [
  {
    label: "precision at T = 2",
    setup:
      "Precision = TP ÷ (TP + FP) on training. Use the chapter 2 counts at threshold 2.",
    prompt: "Precision at T = 2?",
    answer: "2/3",
    idea: "TP = 2 and FP = 1. Two thirds of positive predictions are correct. One third is the lone false positive on (2, 0).",
    options: [
      { id: "2/3", text: "2/3" },
      { id: "1", text: "1" },
      { id: "1/2", text: "1/2" },
      { id: "0", text: "0" },
    ],
  },
  {
    label: "recall at T = 2",
    prompt: "Recall = TP ÷ (TP + FN) at T = 2?",
    answer: "1",
    idea: "Both positives are found. FN = 0, so recall is 1. One half would be T = 5, not T = 2.",
    options: [
      { id: "1", text: "1" },
      { id: "2/3", text: "2/3" },
      { id: "1/2", text: "1/2" },
      { id: "0", text: "0" },
    ],
  },
  {
    label: "recall at T = 5",
    setup: "At T = 5 only x ≥ 5 predicts 1.",
    prompt: "Recall on training?",
    answer: "1/2",
    idea: "TP = 1 and FN = 1 on (4, 1). Half of the positive labels are found. Precision at T = 5 is 1 because FP = 0.",
    options: [
      { id: "1/2", text: "1/2" },
      { id: "1", text: "1" },
      { id: "2/3", text: "2/3" },
      { id: "0", text: "0" },
    ],
  },
  {
    label: "precision at T = 5",
    prompt: "Precision on training at T = 5?",
    answer: "1",
    idea: "The only positive prediction is correct. FP = 0. Recall dropped because a positive label was missed.",
    options: [
      { id: "1", text: "1" },
      { id: "1/2", text: "1/2" },
      { id: "2/3", text: "2/3" },
      { id: "0", text: "0" },
    ],
  },
  {
    label: "recall tradeoff",
    prompt: "Which threshold has higher recall on training, 2 or 5?",
    answer: "2",
    idea: "T = 2 finds both positives. T = 5 misses (4, 1). Precision can be perfect at T = 5 while recall falls.",
    options: [
      { id: "2", text: "T = 2" },
      { id: "5", text: "T = 5" },
      { id: "same", text: "They tie" },
      { id: "3", text: "T = 3" },
    ],
  },
];

export type PrecisionRun = {
  sessionId: string;
  startedAt: number;
  answers: string[];
  choice: string | null;
  revealed: boolean;
  completedAt: number | null;
};

export function freshPrecision(): PrecisionRun {
  return {
    sessionId: crypto.randomUUID(),
    startedAt: Date.now(),
    answers: [],
    choice: null,
    revealed: false,
    completedAt: null,
  };
}

export function parsePrecision(raw: string | null): PrecisionRun | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as PrecisionRun;
    if (!parsed.sessionId || !Array.isArray(parsed.answers)) return null;
    if (parsed.answers.length > precisionQuestions.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function precisionCleared(run: PrecisionRun): number {
  return run.answers.filter((choice, index) => choice === precisionQuestions[index]?.answer).length;
}

export function precisionMisses(run: PrecisionRun): string[] {
  return run.answers.flatMap((choice, index) => {
    const question = precisionQuestions[index];
    if (!question || choice === question.answer) return [];
    return [question.label ?? question.prompt];
  });
}

export function precisionReply(run: PrecisionRun): string {
  const misses = precisionMisses(run);
  const link = "https://atlas.brohammad.tech/classical/precision";
  if (misses.length === 0) return `tried the precision and recall unit. cleared it.\n${link}`;
  return `tried the precision and recall unit. got these wrong: ${misses.join(", ")}.\n${link}`;
}

export function countsAt(threshold: number): ConfusionCounts {
  return confusionCounts(threshold);
}