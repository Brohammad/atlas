import type { Question } from "./lesson";
import { taughtLogLoss } from "./log-loss.ts";
import { sigmoid } from "./sigmoid.ts";
import { WORKED_THRESHOLD } from "./threshold.ts";

export const LOGBIAS_KEY = "atlas.logbias.v1";

/** Slope from chapters 7–9. Bias is the new knob. */
export const WORKED_BIAS_W = 1;
export const WORKED_BIAS = 1;

/** z = w(x − T) + b. At x = T the weight term vanishes and z = b. */
export function logitWithBias(x: number, weight: number = WORKED_BIAS_W, bias: number = WORKED_BIAS): number {
  return weight * (x - WORKED_THRESHOLD) + bias;
}

export function probabilityWithBias(x: number, weight: number = WORKED_BIAS_W, bias: number = WORKED_BIAS): number {
  return sigmoid(logitWithBias(x, weight, bias));
}

export function taughtProbabilityBias(x: number, weight: number = WORKED_BIAS_W, bias: number = WORKED_BIAS): number {
  return Math.round(probabilityWithBias(x, weight, bias) * 100) / 100;
}

export function taughtRowLossBias(
  label: 0 | 1,
  x: number,
  weight: number = WORKED_BIAS_W,
  bias: number = WORKED_BIAS,
): number {
  return taughtLogLoss(label, taughtProbabilityBias(x, weight, bias));
}

/** x where the logit is 0, so p = 0.5. */
export function halfProbabilityX(weight: number = WORKED_BIAS_W, bias: number = WORKED_BIAS): number {
  return WORKED_THRESHOLD - bias / weight;
}

export const logBiasStations = ["p3", "loss", "half", "left", "why"] as const;

export const logBiasQuestions: Question[] = [
  {
    label: "p at (3, 1)",
    setup: "Chapters 10–14 used P(1 | x) = σ(w(x − 3)). That logit is 0 at x = 3 for every w. Add a bias: σ(w(x − 3) + b) with w = 1 and b = 1.",
    prompt: "Soft p at (3, 1), rounded to hundredths?",
    answer: "0.73",
    idea: "The logit is b = 1, so p = σ(1) ≈ 0.73. At b = 0 it was stuck at 0.50.",
    options: [
      { id: "0.73", text: "0.73" },
      { id: "0.5", text: "0.50" },
      { id: "0.88", text: "0.88" },
      { id: "1", text: "1.00" },
    ],
  },
  {
    label: "loss at (3, 1)",
    prompt: "One-point log loss at (3, 1) with this bias?",
    answer: "0.31",
    idea: "−log(0.73) ≈ 0.31. Chapter 12 paid 0.69 because p was 0.50. 0.73 is the probability, not the loss.",
    options: [
      { id: "0.31", text: "0.31" },
      { id: "0.69", text: "0.69" },
      { id: "0.73", text: "0.73" },
      { id: "0", text: "0" },
    ],
  },
  {
    label: "where p = 0.5",
    prompt: "With w = 1 and b = 1, at which x is p exactly 0.5?",
    answer: "2",
    idea: "Set w(x − 3) + b = 0. Then x = 3 − b/w = 2. Bias slides the soft cutoff left.",
    options: [
      { id: "2", text: "2" },
      { id: "3", text: "3" },
      { id: "4", text: "4" },
      { id: "1", text: "1" },
    ],
  },
  {
    label: "point (2, 0)",
    prompt: "One-point log loss at (2, 0) with the same w and b?",
    answer: "0.69",
    idea: "x = 2 is now the half-probability point, so p = 0.50 and −log(1 − p) ≈ 0.69. Bias helped (3, 1) and charged (2, 0).",
    options: [
      { id: "0.69", text: "0.69" },
      { id: "0.31", text: "0.31" },
      { id: "0.13", text: "0.13" },
      { id: "0.5", text: "0.50" },
    ],
  },
  {
    label: "what b changes",
    prompt: "A positive bias mainly does what that raising w cannot?",
    answer: "shift",
    idea: "w scales (x − 3). It is zero at the old cutoff, so it never moves p there. b adds the same amount at every x and slides where p = 0.5.",
    options: [
      { id: "shift", text: "Shifts p at x = 3 off 0.5" },
      { id: "zero", text: "Sets every row loss to 0" },
      { id: "wonly", text: "Leaves p at x = 3 stuck at 0.5" },
      { id: "labels", text: "Flips the training labels" },
    ],
  },
];

export type LogBiasRun = {
  sessionId: string;
  startedAt: number;
  answers: string[];
  choice: string | null;
  revealed: boolean;
  completedAt: number | null;
};

export function freshLogBias(): LogBiasRun {
  return {
    sessionId: crypto.randomUUID(),
    startedAt: Date.now(),
    answers: [],
    choice: null,
    revealed: false,
    completedAt: null,
  };
}

export function parseLogBias(raw: string | null): LogBiasRun | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as LogBiasRun;
    if (!parsed.sessionId || !Array.isArray(parsed.answers)) return null;
    if (parsed.answers.length > logBiasQuestions.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function logBiasCleared(run: LogBiasRun): number {
  return run.answers.filter((choice, index) => choice === logBiasQuestions[index]?.answer).length;
}

export function logBiasMisses(run: LogBiasRun): string[] {
  return run.answers.flatMap((choice, index) => {
    const question = logBiasQuestions[index];
    if (!question || choice === question.answer) return [];
    return [question.label ?? question.prompt];
  });
}

export function logBiasReply(run: LogBiasRun): string {
  const misses = logBiasMisses(run);
  const link = "https://atlas.brohammad.tech/classical/log-bias";
  if (misses.length === 0) return `tried the log bias unit. cleared it.\n${link}`;
  return `tried the log bias unit. got these wrong: ${misses.join(", ")}.\n${link}`;
}