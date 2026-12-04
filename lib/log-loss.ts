import type { Question } from "./lesson";
import { taughtProbability } from "./sigmoid.ts";

export const LOGLOSS_KEY = "atlas.logloss.v1";

/** −[y log p + (1 − y) log(1 − p)] on a clipped p for stability. */
export function binaryLogLoss(label: 0 | 1, probability: number): number {
  const p = Math.min(Math.max(probability, 1e-9), 1 - 1e-9);
  return label === 1 ? -Math.log(p) : -Math.log(1 - p);
}

export function taughtLogLoss(label: 0 | 1, probability: number): number {
  return Math.round(binaryLogLoss(label, probability) * 100) / 100;
}

/** Soft scores from chapter 7 at x = 4 and x = 2. */
export const logLossPositiveX = 4;
export const logLossNegativeX = 2;
export const pAtPositive = taughtProbability(logLossPositiveX);
export const pAtNegative = taughtProbability(logLossNegativeX);

export const logLossStations = ["hit", "miss-pos", "miss-neg", "formula", "why"] as const;

export const logLossQuestions: Question[] = [
  {
    label: "label 1, good p",
    setup: "Log loss on one point: −log p when y = 1. Use p = 0.73 from σ(4 − 3).",
    prompt: "Rounded to hundredths, the loss?",
    answer: "0.31",
    idea: "−log(0.73) is about 0.31. A miss near zero would be much larger. Squared error on p is a different objective.",
    options: [
      { id: "0.31", text: "0.31" },
      { id: "0.73", text: "0.73" },
      { id: "1.31", text: "1.31" },
      { id: "0", text: "0" },
    ],
  },
  {
    label: "label 1, weak p",
    setup: "Same label y = 1 but p = 0.27 (as if the model favored 0).",
    prompt: "Rounded to hundredths, the loss?",
    answer: "1.31",
    idea: "−log(0.27) is about 1.31. Confidence in the wrong direction is expensive under log loss.",
    options: [
      { id: "1.31", text: "1.31" },
      { id: "0.31", text: "0.31" },
      { id: "0.27", text: "0.27" },
      { id: "0.73", text: "0.73" },
    ],
  },
  {
    label: "label 0, wrong p",
    setup: "y = 0 but p = 0.73 — the model leans positive.",
    prompt: "Rounded to hundredths, the loss?",
    answer: "1.31",
    idea: "When y = 0 the loss is −log(1 − p). With p = 0.73 that matches −log(0.27), about 1.31.",
    options: [
      { id: "1.31", text: "1.31" },
      { id: "0.31", text: "0.31" },
      { id: "0.5", text: "0.5" },
      { id: "0", text: "0" },
    ],
  },
  {
    label: "the y = 1 term",
    prompt: "Which expression is the log-loss contribution when y = 1?",
    answer: "neglogp",
    idea: "The y = 1 branch is −log p. The other branch is for y = 0. Squared error on labels is not this loss.",
    options: [
      { id: "neglogp", text: "−log p" },
      { id: "neglog1mp", text: "−log(1 − p)" },
      { id: "sq", text: "(p − y)²" },
      { id: "abs", text: "|p − y|" },
    ],
  },
  {
    label: "why log loss",
    prompt: "Why tune classifiers with log loss instead of squared error on probabilities?",
    answer: "confident-wrong",
    idea: "Log loss blows up when the model is confident and wrong. Squared error on p can stay small for the same mistake.",
    options: [
      { id: "confident-wrong", text: "It punishes confident wrong probabilities heavily" },
      { id: "scale", text: "It removes the need to scale features" },
      { id: "leak", text: "It fixes leakage from the label column" },
      { id: "always-acc", text: "It always raises training accuracy" },
    ],
  },
];

export type LogLossRun = {
  sessionId: string;
  startedAt: number;
  answers: string[];
  choice: string | null;
  revealed: boolean;
  completedAt: number | null;
};

export function freshLogLoss(): LogLossRun {
  return {
    sessionId: crypto.randomUUID(),
    startedAt: Date.now(),
    answers: [],
    choice: null,
    revealed: false,
    completedAt: null,
  };
}

export function parseLogLoss(raw: string | null): LogLossRun | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as LogLossRun;
    if (!parsed.sessionId || !Array.isArray(parsed.answers)) return null;
    if (parsed.answers.length > logLossQuestions.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function logLossCleared(run: LogLossRun): number {
  return run.answers.filter((choice, index) => choice === logLossQuestions[index]?.answer).length;
}

export function logLossMisses(run: LogLossRun): string[] {
  return run.answers.flatMap((choice, index) => {
    const question = logLossQuestions[index];
    if (!question || choice === question.answer) return [];
    return [question.label ?? question.prompt];
  });
}

export function logLossReply(run: LogLossRun): string {
  const misses = logLossMisses(run);
  const link = "https://atlas.brohammad.tech/classical/log-loss";
  if (misses.length === 0) return `tried the log loss unit. cleared it.\n${link}`;
  return `tried the log loss unit. got these wrong: ${misses.join(", ")}.\n${link}`;
}