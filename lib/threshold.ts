import type { Question } from "./lesson";

export const THRESHOLD_KEY = "atlas.threshold.v1";

export type Label = 0 | 1;

export type ThresholdPoint = { x: number; label: Label };

/** Training points separable with predict 1 when x ≥ 3. */
export const trainPoints: ThresholdPoint[] = [
  { x: 1, label: 0 },
  { x: 2, label: 0 },
  { x: 4, label: 1 },
  { x: 5, label: 1 },
];

/** Not in the training table. */
export const holdoutPoint: ThresholdPoint = { x: 3, label: 1 };

export const WORKED_THRESHOLD = 3;

export function predictThreshold(x: number, threshold = WORKED_THRESHOLD): Label {
  return x >= threshold ? 1 : 0;
}

export function trainingMistakes(threshold: number, points: ThresholdPoint[] = trainPoints): number {
  return points.reduce((count, point) => {
    return predictThreshold(point.x, threshold) === point.label ? count : count + 1;
  }, 0);
}

export const thresholdStations = ["predict", "zero", "low", "high", "holdout"] as const;

export const thresholdQuestions: Question[] = [
  {
    label: "one prediction",
    setup:
      "Predict label 1 when x ≥ 3, otherwise 0. The training table is (1, 0), (2, 0), (4, 1), and (5, 1).",
    prompt: "For the point (2, 0), what is the prediction at threshold 3?",
    answer: "0",
    idea: "2 is below 3, so the rule predicts 0. The label is also 0. Predicting 1 would be a false positive on a different threshold, not this point at T = 3.",
    options: [
      { id: "0", text: "0" },
      { id: "1", text: "1" },
      { id: "2", text: "2, the input x" },
      { id: "label", text: "0, because that is the label" },
    ],
  },
  {
    label: "mistakes at T = 3",
    setup: "Same rule and training table. Count a mistake when the prediction ≠ the label.",
    prompt: "How many training mistakes at threshold 3?",
    answer: "0",
    idea: "Every point is on the correct side of 3. One mistake would come from a lower threshold on (2, 0). Two mistakes would mean both negatives were wrong.",
    options: [
      { id: "0", text: "0" },
      { id: "1", text: "1" },
      { id: "2", text: "2" },
      { id: "4", text: "4, the number of points" },
    ],
  },
  {
    label: "false positive at T = 2",
    setup: "Now use threshold 2. Point (2, 0) predicts 1 because 2 ≥ 2.",
    prompt: "What kind of mistake is that on (2, 0)?",
    answer: "fp",
    idea: "The model predicted positive and the label was negative. That is a false positive. A false negative would require predicting 0 on a positive label.",
    options: [
      { id: "fp", text: "False positive" },
      { id: "fn", text: "False negative" },
      { id: "none", text: "Not a mistake" },
      { id: "leak", text: "Target leakage" },
    ],
  },
  {
    label: "mistakes at T = 5",
    setup: "Threshold 5. Only x ≥ 5 predicts 1.",
    prompt: "How many training mistakes?",
    answer: "1",
    idea: "Point (4, 1) predicts 0. That is one false negative. Threshold 3 had zero mistakes. Threshold 2 had one false positive instead.",
    options: [
      { id: "1", text: "1" },
      { id: "0", text: "0" },
      { id: "2", text: "2" },
      { id: "3", text: "3" },
    ],
  },
  {
    label: "holdout at T = 3",
    setup: "Holdout point (3, 1) was not in the training table. Use threshold 3.",
    prompt: "Is the prediction correct?",
    answer: "yes",
    idea: "3 ≥ 3 predicts 1 and the label is 1. Training zero mistakes does not guarantee a new point. Here the holdout still matches.",
    options: [
      { id: "yes", text: "Yes" },
      { id: "no", text: "No" },
      { id: "train", text: "Cannot say without adding it to training" },
      { id: "mean", text: "Use the mean label instead" },
    ],
  },
];

export type ThresholdRun = {
  sessionId: string;
  startedAt: number;
  answers: string[];
  choice: string | null;
  revealed: boolean;
  completedAt: number | null;
};

export function freshThreshold(): ThresholdRun {
  return {
    sessionId: crypto.randomUUID(),
    startedAt: Date.now(),
    answers: [],
    choice: null,
    revealed: false,
    completedAt: null,
  };
}

export function parseThreshold(raw: string | null): ThresholdRun | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as ThresholdRun;
    if (!parsed.sessionId || !Array.isArray(parsed.answers)) return null;
    if (parsed.answers.length > thresholdQuestions.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function thresholdCleared(run: ThresholdRun): number {
  return run.answers.filter((choice, index) => choice === thresholdQuestions[index]?.answer).length;
}

export function thresholdMisses(run: ThresholdRun): string[] {
  return run.answers.flatMap((choice, index) => {
    const question = thresholdQuestions[index];
    if (!question || choice === question.answer) return [];
    return [question.label ?? question.prompt];
  });
}

export function thresholdReply(run: ThresholdRun): string {
  const misses = thresholdMisses(run);
  const link = "https://atlas.brohammad.tech/classical/threshold";
  if (misses.length === 0) return `tried the threshold unit. cleared it.\n${link}`;
  return `tried the threshold unit. got these wrong: ${misses.join(", ")}.\n${link}`;
}