import type { Question } from "./lesson";
import { countsAt, formatFraction, precision, recall } from "./precision.ts";
import type { ConfusionCounts } from "./confusion.ts";

export const F1_KEY = "atlas.f1.v1";

export function f1Score(counts: ConfusionCounts): number {
  const p = precision(counts);
  const r = recall(counts);
  const denom = p + r;
  if (denom === 0) return 0;
  return (2 * p * r) / denom;
}

/** Reduced fraction text for the training thresholds we teach. */
export function f1TrainingText(threshold: number): string {
  if (threshold === 2) return "4/5";
  if (threshold === 3) return "1";
  if (threshold === 5) return "2/3";
  const score = f1Score(countsAt(threshold));
  if (score === 1) return "1";
  if (Math.abs(score - 4 / 5) < 1e-9) return "4/5";
  if (Math.abs(score - 2 / 3) < 1e-9) return "2/3";
  return String(score);
}

export const f1Stations = ["f2", "f5", "best", "zero", "harmonic"] as const;

export const f1Questions: Question[] = [
  {
    label: "F1 at T = 2",
    setup: "F1 = 2 × precision × recall ÷ (precision + recall) on training.",
    prompt: "F1 at threshold 2?",
    answer: "4/5",
    idea: "Precision 2/3 and recall 1. The harmonic-style balance is 4/5, not the arithmetic 5/6.",
    options: [
      { id: "4/5", text: "4/5" },
      { id: "5/6", text: "5/6" },
      { id: "2/3", text: "2/3" },
      { id: "1", text: "1" },
    ],
  },
  {
    label: "F1 at T = 5",
    prompt: "F1 on training at threshold 5?",
    answer: "2/3",
    idea: "Perfect precision but recall 1/2. F1 is 2/3. One is the score only when both precision and recall are 1.",
    options: [
      { id: "2/3", text: "2/3" },
      { id: "1", text: "1" },
      { id: "4/5", text: "4/5" },
      { id: "1/2", text: "1/2" },
    ],
  },
  {
    label: "best F1",
    setup: "Training only. Compare thresholds in {2, 3, 5}.",
    prompt: "Which threshold has the highest F1?",
    answer: "3",
    idea: "T = 3 finds every label with no false positives. F1 is 1. T = 2 and T = 5 each sacrifice one side.",
    options: [
      { id: "3", text: "T = 3" },
      { id: "2", text: "T = 2" },
      { id: "5", text: "T = 5" },
      { id: "tie", text: "T = 2 and T = 5 tie" },
    ],
  },
  {
    label: "F1 when recall is 0",
    setup: "Suppose precision is 1 because there are no positive predictions, but recall is 0.",
    prompt: "What is F1?",
    answer: "0",
    idea: "If either precision or recall is 0, the numerator is 0. A plain average of 1 and 0 would still look like 0.5.",
    options: [
      { id: "0", text: "0" },
      { id: "1/2", text: "1/2" },
      { id: "1", text: "1" },
      { id: "2/3", text: "2/3" },
    ],
  },
  {
    label: "why not average",
    prompt: "Why use F1 instead of (precision + recall) / 2 when both matter?",
    answer: "weak",
    idea: "Averages let one strong number mask a dead recall. F1 only rises when both precision and recall rise together.",
    options: [
      { id: "weak", text: "It drags the score down when precision or recall is near zero" },
      { id: "fp", text: "It counts false positives twice" },
      { id: "train", text: "It only works on training data" },
      { id: "leak", text: "It fixes target leakage" },
    ],
  },
];

export type F1Run = {
  sessionId: string;
  startedAt: number;
  answers: string[];
  choice: string | null;
  revealed: boolean;
  completedAt: number | null;
};

export function freshF1(): F1Run {
  return {
    sessionId: crypto.randomUUID(),
    startedAt: Date.now(),
    answers: [],
    choice: null,
    revealed: false,
    completedAt: null,
  };
}

export function parseF1(raw: string | null): F1Run | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as F1Run;
    if (!parsed.sessionId || !Array.isArray(parsed.answers)) return null;
    if (parsed.answers.length > f1Questions.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function f1Cleared(run: F1Run): number {
  return run.answers.filter((choice, index) => choice === f1Questions[index]?.answer).length;
}

export function f1Misses(run: F1Run): string[] {
  return run.answers.flatMap((choice, index) => {
    const question = f1Questions[index];
    if (!question || choice === question.answer) return [];
    return [question.label ?? question.prompt];
  });
}

export function f1Reply(run: F1Run): string {
  const misses = f1Misses(run);
  const link = "https://atlas.brohammad.tech/classical/f1";
  if (misses.length === 0) return `tried the F1 unit. cleared it.\n${link}`;
  return `tried the F1 unit. got these wrong: ${misses.join(", ")}.\n${link}`;
}

export function trainingF1Summary(threshold: number): string {
  const counts = countsAt(threshold);
  return `T = ${threshold}: P = ${formatFraction(counts.tp, counts.tp + counts.fp)}, R = ${recall(counts) === 1 ? "1" : formatFraction(counts.tp, counts.tp + counts.fn)}, F1 = ${f1TrainingText(threshold)}`;
}