import type { Question } from "./lesson";
import { probabilityWithBias, WORKED_BIAS, WORKED_BIAS_W } from "./log-bias.ts";
import { WORKED_LOG_LR } from "./log-step.ts";
import { WORKED_THRESHOLD, trainPoints, type ThresholdPoint } from "./threshold.ts";

export const JOINTSTEP_KEY = "atlas.jointstep.v1";

/**
 * ∂L/∂w when the logit is w(x − 3) + b.
 * ∂z/∂w = (x − 3), and ∂L/∂z = p − y, so the slope partial is (p − y)(x − 3).
 * At x = 3 the factor is zero and this partial is defined as 0.
 */
export function partialLogLossWBias(
  point: ThresholdPoint,
  weight: number = WORKED_BIAS_W,
  bias: number = WORKED_BIAS,
): number {
  const factor = point.x - WORKED_THRESHOLD;
  if (factor === 0) return 0;
  return (probabilityWithBias(point.x, weight, bias) - point.label) * factor;
}

/** ∂L/∂b = p − y. Repeated here so the joint step reads both partials in one place. */
export function partialLogLossBJoint(
  point: ThresholdPoint,
  weight: number = WORKED_BIAS_W,
  bias: number = WORKED_BIAS,
): number {
  return probabilityWithBias(point.x, weight, bias) - point.label;
}

export function gradTrainingW(weight: number = WORKED_BIAS_W, bias: number = WORKED_BIAS): number {
  return trainPoints.reduce((sum, point) => sum + partialLogLossWBias(point, weight, bias), 0);
}

export function gradTrainingB(weight: number = WORKED_BIAS_W, bias: number = WORKED_BIAS): number {
  return trainPoints.reduce((sum, point) => sum + partialLogLossBJoint(point, weight, bias), 0);
}

export function taughtJointGradW(): number {
  return Math.round(gradTrainingW() * 100) / 100;
}

export function taughtJointGradB(): number {
  return Math.round(gradTrainingB() * 100) / 100;
}

/**
 * Both updates use the gradients at the current (w, b).
 * Neither new value is fed into the other gradient.
 */
export function weightAfterJoint(lr: number = WORKED_LOG_LR): number {
  return Math.round((WORKED_BIAS_W - lr * gradTrainingW()) * 100) / 100;
}

export function biasAfterJoint(lr: number = WORKED_LOG_LR): number {
  return Math.round((WORKED_BIAS - lr * gradTrainingB()) * 100) / 100;
}

export const jointStepStations = ["slope", "w", "b", "dirs", "once"] as const;

export const jointStepQuestions: Question[] = [
  {
    label: "∂L/∂w on training",
    setup: "Same start as chapter 17: w = 1, b = 1. Now step both. ∂L/∂w = (p − y)(x − 3).",
    prompt: "Training total ∂L/∂w, rounded to hundredths?",
    answer: "-1.25",
    idea: "Each row multiplies (p − y) by (x − 3). The sum is about −1.25. Chapter 17’s bias gradient was +0.60.",
    options: [
      { id: "-1.25", text: "−1.25" },
      { id: "1.25", text: "1.25" },
      { id: "0.6", text: "0.60" },
      { id: "-0.27", text: "−0.27" },
    ],
  },
  {
    label: "new w",
    prompt: "w ← w − 0.1 × ∂L/∂w. New w?",
    answer: "1.13",
    idea: "1 − 0.1 × (−1.25) = 1.125, which rounds to 1.13. The negative slope gradient raises w.",
    options: [
      { id: "1.13", text: "1.13" },
      { id: "0.88", text: "0.88" },
      { id: "1.19", text: "1.19" },
      { id: "1", text: "1.00" },
    ],
  },
  {
    label: "new b",
    prompt: "b ← b − 0.1 × ∂L/∂b, using ∂L/∂b at the same starting point. New b?",
    answer: "0.94",
    idea: "The bias gradient is still about 0.60, so b falls to 0.94. That matches chapter 17 because this step does not recompute b after moving w.",
    options: [
      { id: "0.94", text: "0.94" },
      { id: "1.06", text: "1.06" },
      { id: "1.13", text: "1.13" },
      { id: "0.6", text: "0.60" },
    ],
  },
  {
    label: "which way each moves",
    prompt: "One joint descent step does what?",
    answer: "split",
    idea: "∂L/∂w is negative, so w rises. ∂L/∂b is positive, so b falls.",
    options: [
      { id: "split", text: "Raises w and lowers b" },
      { id: "bothup", text: "Raises both" },
      { id: "bothdown", text: "Lowers both" },
      { id: "wonly", text: "Moves w and leaves b at 1" },
    ],
  },
  {
    label: "why b matches chapter 17",
    prompt: "Why is the new b the same as the bias-only step?",
    answer: "once",
    idea: "Both partials are taken at w = 1, b = 1, then applied together. The w update is not plugged back in before computing ∂L/∂b.",
    options: [
      { id: "once", text: "Both gradients are taken at the start, then applied together" },
      { id: "ignore", text: "The joint step ignores ∂L/∂b" },
      { id: "samegrad", text: "∂L/∂w and ∂L/∂b are equal" },
      { id: "fixed", text: "b cannot change when w changes" },
    ],
  },
];

export type JointStepRun = {
  sessionId: string;
  startedAt: number;
  answers: string[];
  choice: string | null;
  revealed: boolean;
  completedAt: number | null;
};

export function freshJointStep(): JointStepRun {
  return {
    sessionId: crypto.randomUUID(),
    startedAt: Date.now(),
    answers: [],
    choice: null,
    revealed: false,
    completedAt: null,
  };
}

export function parseJointStep(raw: string | null): JointStepRun | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as JointStepRun;
    if (!parsed.sessionId || !Array.isArray(parsed.answers)) return null;
    if (parsed.answers.length > jointStepQuestions.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function jointStepCleared(run: JointStepRun): number {
  return run.answers.filter((choice, index) => choice === jointStepQuestions[index]?.answer).length;
}

export function jointStepMisses(run: JointStepRun): string[] {
  return run.answers.flatMap((choice, index) => {
    const question = jointStepQuestions[index];
    if (!question || choice === question.answer) return [];
    return [question.label ?? question.prompt];
  });
}

export function jointStepReply(run: JointStepRun): string {
  const misses = jointStepMisses(run);
  const link = "https://atlas.brohammad.tech/classical/joint-step";
  if (misses.length === 0) return `tried the joint step unit. cleared it.\n${link}`;
  return `tried the joint step unit. got these wrong: ${misses.join(", ")}.\n${link}`;
}