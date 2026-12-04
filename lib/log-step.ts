import type { Question } from "./lesson";
import { sigmoid } from "./sigmoid.ts";
import { sumTrainingLogLoss } from "./train-logloss.ts";
import { WORKED_THRESHOLD, trainPoints, type ThresholdPoint } from "./threshold.ts";

export const LOGSTEP_KEY = "atlas.logstep.v1";

export const WORKED_W = 1;
export const WORKED_LOG_LR = 0.1;

export function scaledLogit(x: number, weight: number, center: number = WORKED_THRESHOLD): number {
  return weight * (x - center);
}

export function probabilityAtWeight(x: number, weight: number, center: number = WORKED_THRESHOLD): number {
  return sigmoid(scaledLogit(x, weight, center));
}

/** ∂L/∂w for one row: (p − y)(x − T). */
export function partialLogLossW(point: ThresholdPoint, weight: number): number {
  const factor = point.x - WORKED_THRESHOLD;
  if (factor === 0) return 0;
  const p = probabilityAtWeight(point.x, weight);
  return (p - point.label) * factor;
}

export function taughtPartial(point: ThresholdPoint, weight: number): number {
  return Math.round(partialLogLossW(point, weight) * 100) / 100;
}

export function gradTrainingLogLoss(weight: number, points: readonly ThresholdPoint[] = trainPoints): number {
  return points.reduce((sum, point) => sum + partialLogLossW(point, weight), 0);
}

export function taughtGrad(weight: number): number {
  return Math.round(gradTrainingLogLoss(weight) * 100) / 100;
}

export function weightAfterStep(weight: number, lr: number = WORKED_LOG_LR): number {
  return Math.round((weight - lr * gradTrainingLogLoss(weight)) * 100) / 100;
}

export const logStepStations = ["one", "sum", "step", "sign", "chain"] as const;

export const logStepQuestions: Question[] = [
  {
    label: "∂L/∂w at (4, 1)",
    setup: "Model P(1 | x) = σ(w(x − 3)). Start w = 1. For one row, ∂L/∂w = (p − y)(x − 3).",
    prompt: "At (4, 1), rounded to hundredths?",
    answer: "-0.27",
    idea: "p is about 0.73 and y = 1, so (p − y) is negative. Multiply by (4 − 3) = 1.",
    options: [
      { id: "-0.27", text: "−0.27" },
      { id: "0.27", text: "0.27" },
      { id: "-0.73", text: "−0.73" },
      { id: "0.73", text: "0.73" },
    ],
  },
  {
    label: "∂L/∂w on training",
    prompt: "Add the four rows at w = 1. Rounded total ∂L/∂w?",
    answer: "-1.01",
    idea: "Negatives at x = 1 and x = 2 pull w up; positives at x = 4 and x = 5 pull w down. The sum is about −1.01.",
    options: [
      { id: "-1.01", text: "−1.01" },
      { id: "1.01", text: "1.01" },
      { id: "-0.27", text: "−0.27" },
      { id: "0.88", text: "0.88" },
    ],
  },
  {
    label: "one descent step",
    setup: `Update w ← w − ${WORKED_LOG_LR} × ∂L/∂w with the total above.`,
    prompt: "New w after one step from 1?",
    answer: "1.1",
    idea: "Subtract a negative gradient: w rises to about 1.10. 0.88 is the loss sum from chapter 9, not a weight.",
    options: [
      { id: "1.1", text: "1.10" },
      { id: "0.9", text: "0.90" },
      { id: "1", text: "1.00" },
      { id: "0.88", text: "0.88" },
    ],
  },
  {
    label: "sign of the step",
    prompt: "∂L/∂w is negative at w = 1. One descent step on w does what?",
    answer: "up",
    idea: "w ← w − η∂L/∂w adds a positive amount when ∂L/∂w is negative. Down would need a positive total gradient.",
    options: [
      { id: "up", text: "Increases w" },
      { id: "down", text: "Decreases w" },
      { id: "same", text: "Leaves w at 1" },
      { id: "flip", text: "Flips the labels" },
    ],
  },
  {
    label: "the chain rule",
    prompt: "Why does each row multiply (p − y) by (x − 3)?",
    answer: "logit",
    idea: "The logit is w(x − 3). ∂z/∂w = (x − 3). Accuracy alone never enters this derivative.",
    options: [
      { id: "logit", text: "The logit w(x − 3) depends on w through (x − 3)" },
      { id: "acc", text: "To match training accuracy from chapter 3" },
      { id: "f1", text: "Because F1 uses threshold 3" },
      { id: "leak", text: "Because x leaked the label" },
    ],
  },
];

export type LogStepRun = {
  sessionId: string;
  startedAt: number;
  answers: string[];
  choice: string | null;
  revealed: boolean;
  completedAt: number | null;
};

export function freshLogStep(): LogStepRun {
  return {
    sessionId: crypto.randomUUID(),
    startedAt: Date.now(),
    answers: [],
    choice: null,
    revealed: false,
    completedAt: null,
  };
}

export function parseLogStep(raw: string | null): LogStepRun | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as LogStepRun;
    if (!parsed.sessionId || !Array.isArray(parsed.answers)) return null;
    if (parsed.answers.length > logStepQuestions.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function logStepCleared(run: LogStepRun): number {
  return run.answers.filter((choice, index) => choice === logStepQuestions[index]?.answer).length;
}

export function logStepMisses(run: LogStepRun): string[] {
  return run.answers.flatMap((choice, index) => {
    const question = logStepQuestions[index];
    if (!question || choice === question.answer) return [];
    return [question.label ?? question.prompt];
  });
}

export function logStepReply(run: LogStepRun): string {
  const misses = logStepMisses(run);
  const link = "https://atlas.brohammad.tech/classical/log-step";
  if (misses.length === 0) return `tried the log loss step unit. cleared it.\n${link}`;
  return `tried the log loss step unit. got these wrong: ${misses.join(", ")}.\n${link}`;
}

/** Same σ(w(x−3)) as this chapter; chapter 9 used w = 1 only. */
export function trainingLossAtWeight(weight: number): number {
  const points = trainPoints.map((point) => ({
    x: point.x,
    label: point.label as 0 | 1,
  }));
  // Reuse chapter 9 sum with per-row p at this weight
  const total = points.reduce((sum, point) => {
    const p = probabilityAtWeight(point.x, weight);
    const clipped = Math.min(Math.max(p, 1e-9), 1 - 1e-9);
    const loss = point.label === 1 ? -Math.log(clipped) : -Math.log(1 - clipped);
    return sum + loss;
  }, 0);
  return Math.round(total * 100) / 100;
}

export function lossDropsAfterStep(): boolean {
  return trainingLossAtWeight(weightAfterStep(WORKED_W)) < sumTrainingLogLoss();
}