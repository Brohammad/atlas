import type { Question } from "./lesson";
import { WORKED_JOINT_B, WORKED_JOINT_W } from "./joint-after.ts";
import { gradTrainingB, gradTrainingW, partialLogLossBJoint } from "./joint-step.ts";
import { WORKED_LOG_LR } from "./log-step.ts";

export const JOINTAGAIN_KEY = "atlas.jointagain.v1";

/** Start of this chapter: the weights chapter 19 just landed on. */
export const AGAIN_W = WORKED_JOINT_W;
export const AGAIN_B = WORKED_JOINT_B;

/**
 * Gradients are recomputed at (w, b) = (1.13, 0.94).
 * Chapter 19's −1.25 and 0.60 were the gradients at (1, 1), before that step.
 */
export function againGradW(): number {
  return gradTrainingW(AGAIN_W, AGAIN_B);
}

export function againGradB(): number {
  return gradTrainingB(AGAIN_W, AGAIN_B);
}

export function taughtAgainGradW(): number {
  return Math.round(againGradW() * 100) / 100;
}

export function taughtAgainGradB(): number {
  return Math.round(againGradB() * 100) / 100;
}

/** ∂L/∂b on the held-out cutoff row. Not included in the training step. */
export function taughtCutoffPartial(): number {
  return Math.round(partialLogLossBJoint({ x: 3, label: 1 }, AGAIN_W, AGAIN_B) * 100) / 100;
}

export function weightAfterAgain(lr: number = WORKED_LOG_LR): number {
  return Math.round((AGAIN_W - lr * againGradW()) * 100) / 100;
}

export function biasAfterAgain(lr: number = WORKED_LOG_LR): number {
  return Math.round((AGAIN_B - lr * againGradB()) * 100) / 100;
}

export const jointAgainStations = ["gradb", "b", "w", "sign", "row"] as const;

export const jointAgainQuestions: Question[] = [
  {
    label: "∂L/∂b at the new point",
    setup: "Chapter 19 left w = 1.13 and b = 0.94. Recompute the training gradients there.",
    prompt: "Training ∂L/∂b, rounded to hundredths?",
    answer: "0.51",
    idea: "The probabilities changed, so the gradient changed. It shrank from 0.60 to about 0.51, and it is still positive.",
    options: [
      { id: "0.51", text: "0.51" },
      { id: "0.6", text: "0.60" },
      { id: "-1.25", text: "−1.25" },
      { id: "-0.28", text: "−0.28" },
    ],
  },
  {
    label: "new b",
    prompt: "b ← b − 0.1 × ∂L/∂b. New b?",
    answer: "0.89",
    idea: "0.94 − 0.1 × 0.51 = 0.889, which rounds to 0.89. A smaller positive gradient still lowers b.",
    options: [
      { id: "0.89", text: "0.89" },
      { id: "0.94", text: "0.94" },
      { id: "0.99", text: "0.99" },
      { id: "1.13", text: "1.13" },
    ],
  },
  {
    label: "new w",
    setup: "Training ∂L/∂w at this point is about −1.06.",
    prompt: "w ← w − 0.1 × ∂L/∂w. New w?",
    answer: "1.24",
    idea: "1.13 − 0.1 × (−1.06) = 1.236, which rounds to 1.24. w keeps rising.",
    options: [
      { id: "1.24", text: "1.24" },
      { id: "1.13", text: "1.13" },
      { id: "1.02", text: "1.02" },
      { id: "0.89", text: "0.89" },
    ],
  },
  {
    label: "direction of b",
    prompt: "This second joint step does what to b?",
    answer: "down",
    idea: "∂L/∂b is still positive, so descent subtracts from b. Recomputing did not flip the sign.",
    options: [
      { id: "down", text: "Lowers b" },
      { id: "up", text: "Raises b" },
      { id: "same", text: "Leaves b at 0.94" },
      { id: "w", text: "Changes only w" },
    ],
  },
  {
    label: "the cutoff row loses",
    setup: "Unseen (3, 1) has ∂L/∂b ≈ −0.28 here. The training total is +0.51.",
    prompt: "Which sign does the b update follow?",
    answer: "table",
    idea: "The step uses the training sum. One held-out row can want a higher b and still lose.",
    options: [
      { id: "table", text: "The training sum, so b falls" },
      { id: "row", text: "The cutoff row, so b rises" },
      { id: "zero", text: "Neither — both partials are zero" },
      { id: "w", text: "∂L/∂w, because x = 3" },
    ],
  },
];

export type JointAgainRun = {
  sessionId: string;
  startedAt: number;
  answers: string[];
  choice: string | null;
  revealed: boolean;
  completedAt: number | null;
};

export function freshJointAgain(): JointAgainRun {
  return {
    sessionId: crypto.randomUUID(),
    startedAt: Date.now(),
    answers: [],
    choice: null,
    revealed: false,
    completedAt: null,
  };
}

export function parseJointAgain(raw: string | null): JointAgainRun | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as JointAgainRun;
    if (!parsed.sessionId || !Array.isArray(parsed.answers)) return null;
    if (parsed.answers.length > jointAgainQuestions.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function jointAgainCleared(run: JointAgainRun): number {
  return run.answers.filter((choice, index) => choice === jointAgainQuestions[index]?.answer).length;
}

export function jointAgainMisses(run: JointAgainRun): string[] {
  return run.answers.flatMap((choice, index) => {
    const question = jointAgainQuestions[index];
    if (!question || choice === question.answer) return [];
    return [question.label ?? question.prompt];
  });
}

export function jointAgainReply(run: JointAgainRun): string {
  const misses = jointAgainMisses(run);
  const link = "https://atlas.brohammad.tech/classical/joint-again";
  if (misses.length === 0) return `tried the second joint step unit. cleared it.\n${link}`;
  return `tried the second joint step unit. got these wrong: ${misses.join(", ")}.\n${link}`;
}