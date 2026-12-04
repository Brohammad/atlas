import type { Question } from "./lesson";
import { sumTrainingLogLossAfterStep, WORKED_WEIGHT_AFTER } from "./log-after.ts";
import { taughtLogLoss } from "./log-loss.ts";
import {
  probabilityAtWeight,
  taughtGrad,
  trainingLossAtWeight,
  weightAfterStep,
  WORKED_LOG_LR,
} from "./log-step.ts";
import { unseenPoints } from "./unseen-threshold.ts";

export const LOGSECOND_KEY = "atlas.logsecond.v1";

/** w after chapter 10; chapter 14 starts here. */
export const WORKED_WEIGHT_START = WORKED_WEIGHT_AFTER;

/** w after one more training step at η = 0.1. */
export const WORKED_WEIGHT_TWO = weightAfterStep(WORKED_WEIGHT_START);

export function sumTrainingAfterSecondStep(): number {
  return trainingLossAtWeight(WORKED_WEIGHT_TWO);
}

export function trainingDropAfterSecondStep(): number {
  return Math.round((sumTrainingLogLossAfterStep() - sumTrainingAfterSecondStep()) * 100) / 100;
}

export const logSecondStations = ["grad", "step", "sum", "drop", "hold"] as const;

export const logSecondQuestions: Question[] = [
  {
    label: "∂L/∂w on training",
    setup: `Model P(1 | x) = σ(w(x − 3)). Start w = ${WORKED_WEIGHT_START} from chapter 11. η = ${WORKED_LOG_LR}.`,
    prompt: "Training ∂L/∂w at this w, rounded to hundredths?",
    answer: "-0.9",
    idea: "The gradient shrinks in magnitude as p moves toward labels, but it is still negative — about −0.90.",
    options: [
      { id: "-0.9", text: "−0.90" },
      { id: "-1.01", text: "−1.01" },
      { id: "0.9", text: "0.90" },
      { id: "-0.4", text: "−0.40" },
    ],
  },
  {
    label: "second descent step",
    prompt: "New w after w ← w − 0.1 × ∂L/∂w?",
    answer: "1.19",
    idea: "1.10 − 0.1(−0.90) = 1.19. 1.10 was the weight after the first step, not a loss.",
    options: [
      { id: "1.19", text: "1.19" },
      { id: "1.2", text: "1.20" },
      { id: "1.1", text: "1.10" },
      { id: "0.78", text: "0.78" },
    ],
  },
  {
    label: "training sum after",
    prompt: "Training log loss total at w = 1.19?",
    answer: "0.71",
    idea: "The sum keeps falling: 0.88 → 0.78 → about 0.71 on the chapter 1 table.",
    options: [
      { id: "0.71", text: "0.71" },
      { id: "0.78", text: "0.78" },
      { id: "0.88", text: "0.88" },
      { id: "1.03", text: "1.03" },
    ],
  },
  {
    label: "drop from chapter 11",
    prompt: "How much did the training sum fall on this second step?",
    answer: "0.07",
    idea: "0.78 − 0.71 = 0.07. Each step usually shrinks the gain as you approach a better fit.",
    options: [
      { id: "0.07", text: "0.07" },
      { id: "0.1", text: "0.10" },
      { id: "0.78", text: "0.78" },
      { id: "0.19", text: "0.19" },
    ],
  },
  {
    label: "(3, 1) on unseen",
    prompt: "After this training-only step, one-point log loss at unseen (3, 1) is still?",
    answer: "0.69",
    idea: "p stays 0.5 on the cutoff; chapter 13 showed ∂L/∂w = 0 there. More w alone does not fix that row.",
    options: [
      { id: "0.69", text: "0.69" },
      { id: "0.5", text: "0.50" },
      { id: "0", text: "0.00" },
      { id: "0.71", text: "0.71" },
    ],
  },
];

export type LogSecondRun = {
  sessionId: string;
  startedAt: number;
  answers: string[];
  choice: string | null;
  revealed: boolean;
  completedAt: number | null;
};

export function freshLogSecond(): LogSecondRun {
  return {
    sessionId: crypto.randomUUID(),
    startedAt: Date.now(),
    answers: [],
    choice: null,
    revealed: false,
    completedAt: null,
  };
}

export function parseLogSecond(raw: string | null): LogSecondRun | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as LogSecondRun;
    if (!parsed.sessionId || !Array.isArray(parsed.answers)) return null;
    if (parsed.answers.length > logSecondQuestions.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function logSecondCleared(run: LogSecondRun): number {
  return run.answers.filter((choice, index) => choice === logSecondQuestions[index]?.answer).length;
}

export function logSecondMisses(run: LogSecondRun): string[] {
  return run.answers.flatMap((choice, index) => {
    const question = logSecondQuestions[index];
    if (!question || choice === question.answer) return [];
    return [question.label ?? question.prompt];
  });
}

export function logSecondReply(run: LogSecondRun): string {
  const misses = logSecondMisses(run);
  const link = "https://atlas.brohammad.tech/classical/log-second";
  if (misses.length === 0) return `tried the second log loss step unit. cleared it.\n${link}`;
  return `tried the second log loss step unit. got these wrong: ${misses.join(", ")}.\n${link}`;
}

export function unseenCutoffLossAt(weight: number): number {
  const point = unseenPoints[1]!;
  const p = Math.round(probabilityAtWeight(point.x, weight) * 100) / 100;
  return taughtLogLoss(point.label, p);
}