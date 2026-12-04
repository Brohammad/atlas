import type { Question } from "./lesson";
import { confusionCounts } from "./confusion.ts";
import type { ThresholdPoint } from "./threshold.ts";

export const UNSEEN_KEY = "atlas.unseen.v1";

/** Unseen scoring table. Not chapter 1 training. */
export const unseenPoints: ThresholdPoint[] = [
  { x: 2, label: 0 },
  { x: 3, label: 1 },
  { x: 6, label: 1 },
  { x: 7, label: 1 },
];

export function mistakes(threshold: number, points: readonly ThresholdPoint[] = unseenPoints): number {
  const counts = confusionCounts(threshold, points);
  return counts.fp + counts.fn;
}

export const unseenStations = ["zero", "one", "pick", "fp1", "two"] as const;

export const unseenQuestions: Question[] = [
  {
    label: "mistakes at T = 3",
    setup:
      "Unseen points (2, 0), (3, 1), (6, 1), (7, 1). Rule: predict 1 when x ≥ T. Count FP + FN.",
    prompt: "How many mistakes at T = 3?",
    answer: "0",
    idea: "Every point is on the correct side of 3. One mistake is T = 4 on (3, 1).",
    options: [
      { id: "0", text: "0" },
      { id: "1", text: "1" },
      { id: "2", text: "2" },
      { id: "4", text: "4" },
    ],
  },
  {
    label: "mistakes at T = 4",
    prompt: "How many mistakes at T = 4?",
    answer: "1",
    idea: "(3, 1) predicts 0. The other three points stay correct.",
    options: [
      { id: "1", text: "1" },
      { id: "0", text: "0" },
      { id: "2", text: "2" },
      { id: "3", text: "3" },
    ],
  },
  {
    label: "best threshold",
    prompt: "Which threshold in {2, 3, 4, 5} minimizes mistakes on this unseen table?",
    answer: "3",
    idea: "T = 3 has zero mistakes. T = 2 adds a false positive on (2, 0). T = 4 and T = 5 each miss at least one positive.",
    options: [
      { id: "3", text: "3" },
      { id: "2", text: "2" },
      { id: "4", text: "4" },
      { id: "5", text: "5" },
    ],
  },
  {
    label: "(2, 0) at T = 2",
    setup: "Threshold 2 on the unseen table.",
    prompt: "What kind of mistake is (2, 0)?",
    answer: "fp",
    idea: "The rule predicts 1 because 2 ≥ 2. The label is 0. That is a false positive.",
    options: [
      { id: "fp", text: "False positive" },
      { id: "fn", text: "False negative" },
      { id: "tn", text: "True negative" },
      { id: "none", text: "Not a mistake" },
    ],
  },
  {
    label: "mistakes at T = 2",
    prompt: "How many mistakes at T = 2 on the unseen table?",
    answer: "1",
    idea: "Only (2, 0) is wrong. Every positive still crosses the threshold.",
    options: [
      { id: "1", text: "1" },
      { id: "0", text: "0" },
      { id: "2", text: "2" },
      { id: "3", text: "3" },
    ],
  },
];

export type UnseenRun = {
  sessionId: string;
  startedAt: number;
  answers: string[];
  choice: string | null;
  revealed: boolean;
  completedAt: number | null;
};

export function freshUnseen(): UnseenRun {
  return {
    sessionId: crypto.randomUUID(),
    startedAt: Date.now(),
    answers: [],
    choice: null,
    revealed: false,
    completedAt: null,
  };
}

export function parseUnseen(raw: string | null): UnseenRun | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as UnseenRun;
    if (!parsed.sessionId || !Array.isArray(parsed.answers)) return null;
    if (parsed.answers.length > unseenQuestions.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function unseenCleared(run: UnseenRun): number {
  return run.answers.filter((choice, index) => choice === unseenQuestions[index]?.answer).length;
}

export function unseenMisses(run: UnseenRun): string[] {
  return run.answers.flatMap((choice, index) => {
    const question = unseenQuestions[index];
    if (!question || choice === question.answer) return [];
    return [question.label ?? question.prompt];
  });
}

export function unseenReply(run: UnseenRun): string {
  const misses = unseenMisses(run);
  const link = "https://atlas.brohammad.tech/classical/unseen";
  if (misses.length === 0) return `tried the unseen threshold unit. cleared it.\n${link}`;
  return `tried the unseen threshold unit. got these wrong: ${misses.join(", ")}.\n${link}`;
}