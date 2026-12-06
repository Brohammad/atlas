import type { Question } from "./lesson";
import { probabilityWithBias, WORKED_BIAS, WORKED_BIAS_W } from "./log-bias.ts";
import type { ThresholdPoint } from "./threshold.ts";

export const BIASGRAD_KEY = "atlas.biasgrad.v1";

/**
 * ∂L/∂b for one row.
 * z = w(x − 3) + b, p = σ(z), and ∂L/∂z = p − y.
 * ∂z/∂b = 1, so the bias partial is p − y. It does not include (x − 3).
 */
export function partialLogLossB(
  point: ThresholdPoint,
  weight: number = WORKED_BIAS_W,
  bias: number = WORKED_BIAS,
): number {
  return probabilityWithBias(point.x, weight, bias) - point.label;
}

/** Hundredths, matching the multiple-choice board. */
export function taughtPartialB(point: ThresholdPoint, weight?: number, bias?: number): number {
  return Math.round(partialLogLossB(point, weight, bias) * 100) / 100;
}

export const biasGradStations = ["cut", "neg", "sign", "chain", "vs"] as const;

export const biasGradQuestions: Question[] = [
  {
    label: "∂L/∂b at (3, 1)",
    setup: "Keep w = 1 and b = 1 from chapter 15. For one row, ∂L/∂b = p − y.",
    prompt: "At (3, 1), rounded to hundredths?",
    answer: "-0.27",
    idea: "p is about 0.73 and y = 1, so p − y is about −0.27. Chapter 13’s ∂L/∂w was 0 here because it multiplied by (x − 3).",
    options: [
      { id: "-0.27", text: "−0.27" },
      { id: "0", text: "0.00" },
      { id: "0.27", text: "0.27" },
      { id: "-0.73", text: "−0.73" },
    ],
  },
  {
    label: "∂L/∂b at (2, 0)",
    prompt: "At (2, 0), rounded to hundredths?",
    answer: "0.5",
    idea: "p = 0.50 and y = 0, so p − y = 0.50. A positive partial means this row wants a smaller b.",
    options: [
      { id: "0.5", text: "0.50" },
      { id: "-0.5", text: "−0.50" },
      { id: "0", text: "0.00" },
      { id: "0.69", text: "0.69" },
    ],
  },
  {
    label: "sign of a bias step",
    prompt: "∂L/∂b is positive at (2, 0). One descent step on b does what to b?",
    answer: "down",
    idea: "b ← b − η∂L/∂b subtracts a positive number. Up would need a negative partial.",
    options: [
      { id: "down", text: "Decreases b" },
      { id: "up", text: "Increases b" },
      { id: "same", text: "Leaves b at 1" },
      { id: "flip", text: "Flips the label" },
    ],
  },
  {
    label: "why no (x − 3)",
    prompt: "Why is ∂L/∂b equal to p − y, with no (x − 3)?",
    answer: "plain",
    idea: "The logit adds b once. ∂z/∂b = 1. The factor (x − 3) belongs to ∂z/∂w.",
    options: [
      { id: "plain", text: "∂z/∂b = 1, so the chain rule stops at p − y" },
      { id: "acc", text: "Accuracy never uses x" },
      { id: "same", text: "∂L/∂b and ∂L/∂w are the same formula" },
      { id: "leak", text: "b leaked the label" },
    ],
  },
  {
    label: "cutoff versus slope",
    prompt: "At x = 3, which partial can change the cutoff row?",
    answer: "bias",
    idea: "∂L/∂w multiplies by 0. ∂L/∂b does not, so a bias step can move p at x = 3.",
    options: [
      { id: "bias", text: "∂L/∂b" },
      { id: "slope", text: "∂L/∂w" },
      { id: "both0", text: "Neither — both are zero" },
      { id: "f1", text: "The F1 score" },
    ],
  },
];

export type BiasGradRun = {
  sessionId: string;
  startedAt: number;
  answers: string[];
  choice: string | null;
  revealed: boolean;
  completedAt: number | null;
};

export function freshBiasGrad(): BiasGradRun {
  return {
    sessionId: crypto.randomUUID(),
    startedAt: Date.now(),
    answers: [],
    choice: null,
    revealed: false,
    completedAt: null,
  };
}

export function parseBiasGrad(raw: string | null): BiasGradRun | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as BiasGradRun;
    if (!parsed.sessionId || !Array.isArray(parsed.answers)) return null;
    if (parsed.answers.length > biasGradQuestions.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function biasGradCleared(run: BiasGradRun): number {
  return run.answers.filter((choice, index) => choice === biasGradQuestions[index]?.answer).length;
}

export function biasGradMisses(run: BiasGradRun): string[] {
  return run.answers.flatMap((choice, index) => {
    const question = biasGradQuestions[index];
    if (!question || choice === question.answer) return [];
    return [question.label ?? question.prompt];
  });
}

export function biasGradReply(run: BiasGradRun): string {
  const misses = biasGradMisses(run);
  const link = "https://atlas.brohammad.tech/classical/bias-grad";
  if (misses.length === 0) return `tried the bias gradient unit. cleared it.\n${link}`;
  return `tried the bias gradient unit. got these wrong: ${misses.join(", ")}.\n${link}`;
}