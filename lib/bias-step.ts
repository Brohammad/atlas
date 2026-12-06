import type { Question } from "./lesson";
import { partialLogLossB } from "./bias-grad.ts";
import { WORKED_BIAS, WORKED_BIAS_W } from "./log-bias.ts";
import { WORKED_LOG_LR } from "./log-step.ts";
import { trainPoints, type ThresholdPoint } from "./threshold.ts";

export const BIASSTEP_KEY = "atlas.biasstep.v1";

/** Sum of ∂L/∂b on the chapter 1 training rows. w stays 1. */
export function gradTrainingBias(
  bias: number = WORKED_BIAS,
  weight: number = WORKED_BIAS_W,
  points: readonly ThresholdPoint[] = trainPoints,
): number {
  return points.reduce((sum, point) => sum + partialLogLossB(point, weight, bias), 0);
}

export function taughtBiasGrad(bias?: number): number {
  return Math.round(gradTrainingBias(bias) * 100) / 100;
}

/**
 * One descent step on b only. w is held fixed.
 * Round after the update, same convention as the weight step in chapter 10.
 */
export function biasAfterStep(bias: number = WORKED_BIAS, lr: number = WORKED_LOG_LR): number {
  return Math.round((bias - lr * gradTrainingBias(bias)) * 100) / 100;
}

export const biasStepStations = ["sum", "step", "sign", "who", "rate"] as const;

export const biasStepQuestions: Question[] = [
  {
    label: "∂L/∂b on training",
    setup: "Training rows (1, 0), (2, 0), (4, 1), (5, 1). w = 1, b = 1. Add ∂L/∂b = p − y on each row.",
    prompt: "Training total ∂L/∂b, rounded to hundredths?",
    answer: "0.6",
    idea: "The two negatives contribute about 0.27 and 0.50. The positives only give about −0.12 and −0.05. The sum is about 0.60.",
    options: [
      { id: "0.6", text: "0.60" },
      { id: "-0.6", text: "−0.60" },
      { id: "-0.27", text: "−0.27" },
      { id: "0.5", text: "0.50" },
    ],
  },
  {
    label: "one bias step",
    setup: "Update b ← b − 0.1 × ∂L/∂b. Leave w at 1.",
    prompt: "New b after one step from 1?",
    answer: "0.94",
    idea: "1 − 0.1 × 0.60 = 0.94. 1.19 was a weight from chapter 14, not a bias.",
    options: [
      { id: "0.94", text: "0.94" },
      { id: "1.06", text: "1.06" },
      { id: "1", text: "1.00" },
      { id: "1.19", text: "1.19" },
    ],
  },
  {
    label: "sign of the training step",
    prompt: "The training ∂L/∂b is positive. The step on b does what?",
    answer: "down",
    idea: "Descent subtracts a positive gradient, so b falls. Chapter 10 raised w because that gradient was negative.",
    options: [
      { id: "down", text: "Decreases b" },
      { id: "up", text: "Increases b" },
      { id: "w", text: "Increases w instead" },
      { id: "same", text: "Leaves b at 1" },
    ],
  },
  {
    label: "which rows dominate",
    prompt: "Why is the training bias gradient positive?",
    answer: "neg",
    idea: "p is too high on the y = 0 rows, especially (2, 0). Their positive (p − y) outweighs the small negative partials on y = 1.",
    options: [
      { id: "neg", text: "The y = 0 rows want a lower b" },
      { id: "pos", text: "The y = 1 rows want a higher b and they win" },
      { id: "zero", text: "Every row partial is zero" },
      { id: "w", text: "Because ∂L/∂w was negative" },
    ],
  },
  {
    label: "what 0.1 is",
    prompt: "In b ← b − 0.1 × ∂L/∂b, what is 0.1?",
    answer: "size",
    idea: "0.1 is the learning rate from chapter 10. It scales the step. It is not the gradient and not the new bias.",
    options: [
      { id: "size", text: "The learning rate" },
      { id: "grad", text: "The training gradient" },
      { id: "bias", text: "The new bias" },
      { id: "loss", text: "The training log loss" },
    ],
  },
];

export type BiasStepRun = {
  sessionId: string;
  startedAt: number;
  answers: string[];
  choice: string | null;
  revealed: boolean;
  completedAt: number | null;
};

export function freshBiasStep(): BiasStepRun {
  return {
    sessionId: crypto.randomUUID(),
    startedAt: Date.now(),
    answers: [],
    choice: null,
    revealed: false,
    completedAt: null,
  };
}

export function parseBiasStep(raw: string | null): BiasStepRun | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as BiasStepRun;
    if (!parsed.sessionId || !Array.isArray(parsed.answers)) return null;
    if (parsed.answers.length > biasStepQuestions.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function biasStepCleared(run: BiasStepRun): number {
  return run.answers.filter((choice, index) => choice === biasStepQuestions[index]?.answer).length;
}

export function biasStepMisses(run: BiasStepRun): string[] {
  return run.answers.flatMap((choice, index) => {
    const question = biasStepQuestions[index];
    if (!question || choice === question.answer) return [];
    return [question.label ?? question.prompt];
  });
}

export function biasStepReply(run: BiasStepRun): string {
  const misses = biasStepMisses(run);
  const link = "https://atlas.brohammad.tech/classical/bias-step";
  if (misses.length === 0) return `tried the bias step unit. cleared it.\n${link}`;
  return `tried the bias step unit. got these wrong: ${misses.join(", ")}.\n${link}`;
}