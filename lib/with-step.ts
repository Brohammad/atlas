import type { Question } from "./lesson";
import { biasAfterAgain } from "./joint-again.ts";
import { taughtRowLossBias } from "./log-bias.ts";
import { WORKED_LOG_LR } from "./log-step.ts";
import { trainPoints, type ThresholdPoint } from "./threshold.ts";
import { WITH_B, WITH_W, gradWithCutoff } from "./with-row.ts";

export const WITHSTEP_KEY = "atlas.withstep.v1";

/**
 * One descent step on b only. w stays at 1.13.
 * The gradient includes (3, 1), unlike the training-only step that landed at 0.89.
 */
export function biasWithCutoff(lr: number = WORKED_LOG_LR): number {
  return Math.round((WITH_B - lr * gradWithCutoff()) * 100) / 100;
}

export function sumTrainingAtBias(bias: number, points: readonly ThresholdPoint[] = trainPoints): number {
  const total = points.reduce((sum, point) => sum + taughtRowLossBias(point.label, point.x, WITH_W, bias), 0);
  return Math.round(total * 100) / 100;
}

export function cutoffLossAtBias(bias: number): number {
  return taughtRowLossBias(1, 3, WITH_W, bias);
}

export const withStepStations = ["b", "vs", "cut", "train", "why"] as const;

export const withStepQuestions: Question[] = [
  {
    label: "new b",
    setup: "w stays 1.13. Step b ← b − 0.1 × 0.23 from b = 0.94, using the gradient that includes (3, 1).",
    prompt: "New b?",
    answer: "0.92",
    idea: "0.94 − 0.1 × 0.23 = 0.917, which rounds to 0.92. Chapter 21’s training-only step went to 0.89.",
    options: [
      { id: "0.92", text: "0.92" },
      { id: "0.89", text: "0.89" },
      { id: "0.94", text: "0.94" },
      { id: "0.97", text: "0.97" },
    ],
  },
  {
    label: "versus 0.89",
    prompt: "Compared with the training-only landing at 0.89, this b is?",
    answer: "higher",
    idea: "0.92 is above 0.89. The negative cutoff partial made the downward step shorter.",
    options: [
      { id: "higher", text: "Higher" },
      { id: "lower", text: "Lower" },
      { id: "same", text: "The same" },
      { id: "w", text: "A new w, not a b" },
    ],
  },
  {
    label: "cutoff loss at 0.92",
    prompt: "One-point log loss at (3, 1) with this b?",
    answer: "0.33",
    idea: "p stays about 0.72, so the loss stays 0.33. At b = 0.89 it was 0.34.",
    options: [
      { id: "0.33", text: "0.33" },
      { id: "0.34", text: "0.34" },
      { id: "0.31", text: "0.31" },
      { id: "0.92", text: "0.92" },
    ],
  },
  {
    label: "training loss",
    setup: "At this same w, training loss at b = 0.89 is 0.97.",
    prompt: "Training loss at b = 0.92, compared with that?",
    answer: "more",
    idea: "It is 1.00, higher than 0.97. Counting (3, 1) skipped the extra training drop and kept the cutoff at 0.33.",
    options: [
      { id: "more", text: "Higher, at 1.00" },
      { id: "less", text: "Lower, at 0.87" },
      { id: "same", text: "Also 0.97" },
      { id: "zero", text: "Zero" },
    ],
  },
  {
    label: "why the step was shorter",
    prompt: "Why did b stop at 0.92 instead of 0.89?",
    answer: "counted",
    idea: "∂L/∂b was 0.23, not 0.51, because (3, 1) was inside the sum.",
    options: [
      { id: "counted", text: "(3, 1) was inside ∂L/∂b" },
      { id: "lr", text: "The learning rate was 0.01" },
      { id: "w", text: "w fell and cancelled the step" },
      { id: "label", text: "The training labels changed" },
    ],
  },
];

export type WithStepRun = {
  sessionId: string;
  startedAt: number;
  answers: string[];
  choice: string | null;
  revealed: boolean;
  completedAt: number | null;
};

export function freshWithStep(): WithStepRun {
  return {
    sessionId: crypto.randomUUID(),
    startedAt: Date.now(),
    answers: [],
    choice: null,
    revealed: false,
    completedAt: null,
  };
}

export function parseWithStep(raw: string | null): WithStepRun | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as WithStepRun;
    if (!parsed.sessionId || !Array.isArray(parsed.answers)) return null;
    if (parsed.answers.length > withStepQuestions.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function withStepCleared(run: WithStepRun): number {
  return run.answers.filter((choice, index) => choice === withStepQuestions[index]?.answer).length;
}

export function withStepMisses(run: WithStepRun): string[] {
  return run.answers.flatMap((choice, index) => {
    const question = withStepQuestions[index];
    if (!question || choice === question.answer) return [];
    return [question.label ?? question.prompt];
  });
}

export function withStepReply(run: WithStepRun): string {
  const misses = withStepMisses(run);
  const link = "https://atlas.brohammad.tech/classical/with-step";
  if (misses.length === 0) return `tried the step-with-cutoff unit. cleared it.\n${link}`;
  return `tried the step-with-cutoff unit. got these wrong: ${misses.join(", ")}.\n${link}`;
}

/** Training-only landing from chapter 21, used as the comparison. */
export function biasLeftOut(): number {
  return biasAfterAgain();
}