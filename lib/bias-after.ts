import type { Question } from "./lesson";
import { biasAfterStep } from "./bias-step.ts";
import { taughtRowLossBias, WORKED_BIAS, WORKED_BIAS_W } from "./log-bias.ts";
import { trainPoints, type ThresholdPoint } from "./threshold.ts";

export const BIASAFTER_KEY = "atlas.biasafter.v1";

/** b after the chapter 17 training step. */
export const WORKED_BIAS_AFTER = biasAfterStep();

/**
 * Sum of rounded one-point losses, so the board addition matches the total.
 * w stays at 1. Only b changes between chapters 15 and 17.
 */
export function sumTrainingLossAtBias(
  bias: number = WORKED_BIAS,
  weight: number = WORKED_BIAS_W,
  points: readonly ThresholdPoint[] = trainPoints,
): number {
  const total = points.reduce((sum, point) => sum + taughtRowLossBias(point.label, point.x, weight, bias), 0);
  return Math.round(total * 100) / 100;
}

export function trainingBiasDrop(): number {
  return Math.round((sumTrainingLossAtBias(WORKED_BIAS) - sumTrainingLossAtBias(WORKED_BIAS_AFTER)) * 100) / 100;
}

export const biasAfterStations = ["before", "after", "drop", "hold", "why"] as const;

export const biasAfterQuestions: Question[] = [
  {
    label: "training sum at b = 1",
    setup: "Same four training rows. w = 1. Losses use the rounded p on each row.",
    prompt: "Training log loss total at b = 1?",
    answer: "1.18",
    idea: "0.31 + 0.69 + 0.13 + 0.05 = 1.18. Chapter 9’s 0.88 was this table at b = 0.",
    options: [
      { id: "1.18", text: "1.18" },
      { id: "0.88", text: "0.88" },
      { id: "0.69", text: "0.69" },
      { id: "0.31", text: "0.31" },
    ],
  },
  {
    label: "training sum at b = 0.94",
    prompt: "Training log loss total after the bias step?",
    answer: "1.16",
    idea: "Rounded row losses are about 0.30, 0.67, 0.14, and 0.05. They add to 1.16.",
    options: [
      { id: "1.16", text: "1.16" },
      { id: "1.18", text: "1.18" },
      { id: "0.94", text: "0.94" },
      { id: "0.71", text: "0.71" },
    ],
  },
  {
    label: "drop on training",
    prompt: "How much did the training sum fall?",
    answer: "0.02",
    idea: "1.18 − 1.16 = 0.02. Smaller than the 0.10 drop from the first weight step. 0.94 is the new bias.",
    options: [
      { id: "0.02", text: "0.02" },
      { id: "0.1", text: "0.10" },
      { id: "0.06", text: "0.06" },
      { id: "0.94", text: "0.94" },
    ],
  },
  {
    label: "(3, 1) after the step",
    prompt: "One-point log loss at unseen (3, 1) with b = 0.94?",
    answer: "0.33",
    idea: "p falls from 0.73 to about 0.72, so −log p rises from 0.31 to 0.33. Training improved. This row did not.",
    options: [
      { id: "0.33", text: "0.33" },
      { id: "0.31", text: "0.31" },
      { id: "0.69", text: "0.69" },
      { id: "0.02", text: "0.02" },
    ],
  },
  {
    label: "why the cutoff got worse",
    prompt: "Why did (3, 1) pay more after a step that lowered training loss?",
    answer: "down",
    idea: "The training gradient on b was positive, so b decreased. Lower b lowers p at every x, including the positive label at x = 3.",
    options: [
      { id: "down", text: "b fell, so p at x = 3 fell" },
      { id: "up", text: "b rose, so p at x = 3 rose" },
      { id: "w", text: "w changed and zeroed the logit" },
      { id: "label", text: "The label at x = 3 flipped to 0" },
    ],
  },
];

export type BiasAfterRun = {
  sessionId: string;
  startedAt: number;
  answers: string[];
  choice: string | null;
  revealed: boolean;
  completedAt: number | null;
};

export function freshBiasAfter(): BiasAfterRun {
  return {
    sessionId: crypto.randomUUID(),
    startedAt: Date.now(),
    answers: [],
    choice: null,
    revealed: false,
    completedAt: null,
  };
}

export function parseBiasAfter(raw: string | null): BiasAfterRun | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as BiasAfterRun;
    if (!parsed.sessionId || !Array.isArray(parsed.answers)) return null;
    if (parsed.answers.length > biasAfterQuestions.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function biasAfterCleared(run: BiasAfterRun): number {
  return run.answers.filter((choice, index) => choice === biasAfterQuestions[index]?.answer).length;
}

export function biasAfterMisses(run: BiasAfterRun): string[] {
  return run.answers.flatMap((choice, index) => {
    const question = biasAfterQuestions[index];
    if (!question || choice === question.answer) return [];
    return [question.label ?? question.prompt];
  });
}

export function biasAfterReply(run: BiasAfterRun): string {
  const misses = biasAfterMisses(run);
  const link = "https://atlas.brohammad.tech/classical/bias-after";
  if (misses.length === 0) return `tried the loss after bias unit. cleared it.\n${link}`;
  return `tried the loss after bias unit. got these wrong: ${misses.join(", ")}.\n${link}`;
}