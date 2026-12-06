import type { Question } from "./lesson";
import { biasAfterAgain, weightAfterAgain } from "./joint-again.ts";
import { trainingLossJoint } from "./joint-after.ts";
import { taughtRowLossBias } from "./log-bias.ts";
import { trainPoints, type ThresholdPoint } from "./threshold.ts";

export const JOINTSCORE_KEY = "atlas.jointscore.v1";

/** Weights after the second joint step. */
export const SCORED_W = weightAfterAgain();
export const SCORED_B = biasAfterAgain();

export function sumTaughtAt(points: readonly ThresholdPoint[], weight: number, bias: number): number {
  const total = points.reduce((sum, point) => sum + taughtRowLossBias(point.label, point.x, weight, bias), 0);
  return Math.round(total * 100) / 100;
}

export function trainingLossAgain(): number {
  return sumTaughtAt(trainPoints, SCORED_W, SCORED_B);
}

export function trainingDropAgain(): number {
  return Math.round((trainingLossJoint() - trainingLossAgain()) * 100) / 100;
}

export function cutoffLossAgain(): number {
  return taughtRowLossBias(1, 3, SCORED_W, SCORED_B);
}

export const jointScoreStations = ["train", "drop", "cut", "vs", "why"] as const;

export const jointScoreQuestions: Question[] = [
  {
    label: "training sum",
    setup: `Second step left w = ${SCORED_W} and b = ${SCORED_B}. Add the rounded training losses.`,
    prompt: "Training log loss total?",
    answer: "0.87",
    idea: "0.19 + 0.53 + 0.12 + 0.03 = 0.87. Chapter 20’s total at the previous weights was 1.00.",
    options: [
      { id: "0.87", text: "0.87" },
      { id: "1", text: "1.00" },
      { id: "0.89", text: "0.89" },
      { id: "0.34", text: "0.34" },
    ],
  },
  {
    label: "drop from chapter 20",
    prompt: "How much did the training sum fall?",
    answer: "0.13",
    idea: "1.00 − 0.87 = 0.13. 0.89 is the new bias, not the drop.",
    options: [
      { id: "0.13", text: "0.13" },
      { id: "0.02", text: "0.02" },
      { id: "0.89", text: "0.89" },
      { id: "1", text: "1.00" },
    ],
  },
  {
    label: "(3, 1) after the second step",
    prompt: "One-point log loss at unseen (3, 1)?",
    answer: "0.34",
    idea: "p is about 0.71, so −log p is about 0.34. Chapter 20 had 0.33 at b = 0.94.",
    options: [
      { id: "0.34", text: "0.34" },
      { id: "0.33", text: "0.33" },
      { id: "0.31", text: "0.31" },
      { id: "0.71", text: "0.71" },
    ],
  },
  {
    label: "versus chapter 20",
    prompt: "Compared with 0.33, the cutoff row is?",
    answer: "worse",
    idea: "0.34 is higher than 0.33. Training improved. This held-out positive did not.",
    options: [
      { id: "worse", text: "Worse" },
      { id: "better", text: "Better" },
      { id: "same", text: "Unchanged" },
      { id: "zero", text: "Now zero" },
    ],
  },
  {
    label: "why it rose",
    prompt: "Why did (3, 1) pay more after a step that lowered training loss?",
    answer: "b",
    idea: "b fell from 0.94 to 0.89. At x = 3 the logit is b, so p fell and −log p rose.",
    options: [
      { id: "b", text: "b fell, so p at x = 3 fell" },
      { id: "w", text: "w rose, and that lowers p at x = 3" },
      { id: "label", text: "The label at x = 3 flipped" },
      { id: "sum", text: "The training sum is the cutoff loss" },
    ],
  },
];

export type JointScoreRun = {
  sessionId: string;
  startedAt: number;
  answers: string[];
  choice: string | null;
  revealed: boolean;
  completedAt: number | null;
};

export function freshJointScore(): JointScoreRun {
  return {
    sessionId: crypto.randomUUID(),
    startedAt: Date.now(),
    answers: [],
    choice: null,
    revealed: false,
    completedAt: null,
  };
}

export function parseJointScore(raw: string | null): JointScoreRun | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as JointScoreRun;
    if (!parsed.sessionId || !Array.isArray(parsed.answers)) return null;
    if (parsed.answers.length > jointScoreQuestions.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function jointScoreCleared(run: JointScoreRun): number {
  return run.answers.filter((choice, index) => choice === jointScoreQuestions[index]?.answer).length;
}

export function jointScoreMisses(run: JointScoreRun): string[] {
  return run.answers.flatMap((choice, index) => {
    const question = jointScoreQuestions[index];
    if (!question || choice === question.answer) return [];
    return [question.label ?? question.prompt];
  });
}

export function jointScoreReply(run: JointScoreRun): string {
  const misses = jointScoreMisses(run);
  const link = "https://atlas.brohammad.tech/classical/joint-score";
  if (misses.length === 0) return `tried the second joint score unit. cleared it.\n${link}`;
  return `tried the second joint score unit. got these wrong: ${misses.join(", ")}.\n${link}`;
}