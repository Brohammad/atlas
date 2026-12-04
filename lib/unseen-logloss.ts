import type { Question } from "./lesson";
import { taughtLogLoss } from "./log-loss.ts";
import { sumTrainingLogLossAfterStep, WORKED_WEIGHT_AFTER } from "./log-after.ts";
import { probabilityAtWeight } from "./log-step.ts";
import { unseenPoints } from "./unseen-threshold.ts";
import type { ThresholdPoint } from "./threshold.ts";

export const UNSEENLOGLOSS_KEY = "atlas.unseenlogloss.v1";

export { unseenPoints };

export function taughtProbabilityUnseen(x: number, weight: number = WORKED_WEIGHT_AFTER): number {
  return Math.round(probabilityAtWeight(x, weight) * 100) / 100;
}

export function pointLogLossUnseen(point: ThresholdPoint, weight: number = WORKED_WEIGHT_AFTER): number {
  const p = taughtProbabilityUnseen(point.x, weight);
  return taughtLogLoss(point.label, p);
}

export function sumUnseenLogLoss(weight: number = WORKED_WEIGHT_AFTER): number {
  const total = unseenPoints.reduce((sum, point) => {
    const p = probabilityAtWeight(point.x, weight);
    const clipped = Math.min(Math.max(p, 1e-9), 1 - 1e-9);
    const loss = point.label === 1 ? -Math.log(clipped) : -Math.log(1 - clipped);
    return sum + loss;
  }, 0);
  return Math.round(total * 100) / 100;
}

export function unseenLossAboveTraining(): boolean {
  return sumUnseenLogLoss() > sumTrainingLogLossAfterStep();
}

export const unseenLogLossStations = ["p3", "row3", "sum", "compare", "mid"] as const;

export const unseenLogLossQuestions: Question[] = [
  {
    label: "p at (3, 1)",
    setup: `Chapter 11 left w = ${WORKED_WEIGHT_AFTER}. Unseen rows (2, 0), (3, 1), (6, 1), (7, 1). Model P(1 | x) = σ(w(x − 3)).`,
    prompt: "Soft p at (3, 1), rounded to hundredths?",
    answer: "0.5",
    idea: "The logit is w(3 − 3) = 0, so σ(0) = 0.5 no matter how large w is.",
    options: [
      { id: "0.5", text: "0.50" },
      { id: "0.73", text: "0.73" },
      { id: "0.69", text: "0.69" },
      { id: "0.96", text: "0.96" },
    ],
  },
  {
    label: "point (3, 1)",
    prompt: "One-point log loss at (3, 1) with this w?",
    answer: "0.69",
    idea: "−log(0.5) ≈ 0.69. It is the largest row loss on the unseen table at this weight.",
    options: [
      { id: "0.69", text: "0.69" },
      { id: "0.29", text: "0.29" },
      { id: "0.04", text: "0.04" },
      { id: "0.78", text: "0.78" },
    ],
  },
  {
    label: "sum on unseen",
    prompt: "Add the four unseen row losses at w = 1.10. Total log loss?",
    answer: "1.03",
    idea: "0.29 + 0.69 + 0.04 + 0.01 ≈ 1.03. Chapter 11 had 0.78 on training at the same w.",
    options: [
      { id: "1.03", text: "1.03" },
      { id: "0.78", text: "0.78" },
      { id: "1.07", text: "1.07" },
      { id: "0.88", text: "0.88" },
    ],
  },
  {
    label: "training vs unseen",
    prompt: "At w = 1.10, training sum is 0.78. Which total is higher?",
    answer: "unseen",
    idea: "1.03 on unseen beats 0.78 on training. Fitting only the chapter 1 table does not guarantee the lowest loss elsewhere.",
    options: [
      { id: "unseen", text: "Unseen table total" },
      { id: "train", text: "Training table total" },
      { id: "same", text: "They are equal" },
      { id: "zero", text: "Both are zero" },
    ],
  },
  {
    label: "why (3, 1) sits at 0.5",
    prompt: "Why did raising w not move p at x = 3?",
    answer: "mid",
    idea: "x − 3 = 0 at the cutoff, so the logit stays 0. Hard threshold T = 3 already predicts 1 there; soft p is still uncertain.",
    options: [
      { id: "mid", text: "x − 3 is zero, so the logit is zero" },
      { id: "leak", text: "The label leaked into w" },
      { id: "wcap", text: "w cannot affect any positive row" },
      { id: "sig", text: "σ is undefined at x = 3" },
    ],
  },
];

export type UnseenLogLossRun = {
  sessionId: string;
  startedAt: number;
  answers: string[];
  choice: string | null;
  revealed: boolean;
  completedAt: number | null;
};

export function freshUnseenLogLoss(): UnseenLogLossRun {
  return {
    sessionId: crypto.randomUUID(),
    startedAt: Date.now(),
    answers: [],
    choice: null,
    revealed: false,
    completedAt: null,
  };
}

export function parseUnseenLogLoss(raw: string | null): UnseenLogLossRun | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as UnseenLogLossRun;
    if (!parsed.sessionId || !Array.isArray(parsed.answers)) return null;
    if (parsed.answers.length > unseenLogLossQuestions.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function unseenLogLossCleared(run: UnseenLogLossRun): number {
  return run.answers.filter((choice, index) => choice === unseenLogLossQuestions[index]?.answer).length;
}

export function unseenLogLossMisses(run: UnseenLogLossRun): string[] {
  return run.answers.flatMap((choice, index) => {
    const question = unseenLogLossQuestions[index];
    if (!question || choice === question.answer) return [];
    return [question.label ?? question.prompt];
  });
}

export function unseenLogLossReply(run: UnseenLogLossRun): string {
  const misses = unseenLogLossMisses(run);
  const link = "https://atlas.brohammad.tech/classical/unseen-logloss";
  if (misses.length === 0) return `tried the unseen log loss unit. cleared it.\n${link}`;
  return `tried the unseen log loss unit. got these wrong: ${misses.join(", ")}.\n${link}`;
}

export function rowSummaryUnseen(point: ThresholdPoint): string {
  const p = taughtProbabilityUnseen(point.x);
  return `(${point.x}, ${point.label}): p = ${p}, loss = ${pointLogLossUnseen(point)}`;
}