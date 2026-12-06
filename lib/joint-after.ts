import type { Question } from "./lesson";
import { biasAfterJoint, weightAfterJoint } from "./joint-step.ts";
import { taughtRowLossBias } from "./log-bias.ts";
import { trainPoints, type ThresholdPoint } from "./threshold.ts";
import { unseenPoints } from "./unseen-threshold.ts";

export const JOINTAFTER_KEY = "atlas.jointafter.v1";

/** Weights after the chapter 19 simultaneous step. */
export const WORKED_JOINT_W = weightAfterJoint();
export const WORKED_JOINT_B = biasAfterJoint();

/** Sum of rounded one-point losses so the board addition matches the total. */
export function sumTaughtLoss(
  points: readonly ThresholdPoint[],
  weight: number,
  bias: number,
): number {
  const total = points.reduce((sum, point) => sum + taughtRowLossBias(point.label, point.x, weight, bias), 0);
  return Math.round(total * 100) / 100;
}

export function trainingLossJoint(): number {
  return sumTaughtLoss(trainPoints, WORKED_JOINT_W, WORKED_JOINT_B);
}

export function unseenLossJoint(): number {
  return sumTaughtLoss(unseenPoints, WORKED_JOINT_W, WORKED_JOINT_B);
}

export function cutoffLossJoint(): number {
  return taughtRowLossBias(1, 3, WORKED_JOINT_W, WORKED_JOINT_B);
}

export const jointAfterStations = ["train", "vs", "cut", "unseen", "why"] as const;

export const jointAfterQuestions: Question[] = [
  {
    label: "training sum",
    setup: `After the joint step, w = ${WORKED_JOINT_W} and b = ${WORKED_JOINT_B}. Add the rounded row losses.`,
    prompt: "Training log loss total?",
    answer: "1",
    idea: "0.24 + 0.60 + 0.12 + 0.04 = 1.00. At the start (w = 1, b = 1) the same table was 1.18.",
    options: [
      { id: "1", text: "1.00" },
      { id: "1.16", text: "1.16" },
      { id: "1.18", text: "1.18" },
      { id: "0.94", text: "0.94" },
    ],
  },
  {
    label: "versus bias only",
    setup: "Chapter 18 left training loss at 1.16 with w still 1 and b = 0.94.",
    prompt: "Which training total is lower?",
    answer: "joint",
    idea: "1.00 is below 1.16. Moving w as well as b fits the training rows more tightly than moving b alone.",
    options: [
      { id: "joint", text: "The joint step" },
      { id: "bias", text: "The bias-only step" },
      { id: "same", text: "They match" },
      { id: "start", text: "The start at w = 1, b = 1" },
    ],
  },
  {
    label: "(3, 1) after the joint step",
    prompt: "One-point log loss at unseen (3, 1)?",
    answer: "0.33",
    idea: "p is still about 0.72. Chapter 18 also had 0.33. Changing w does not enter the logit at x = 3.",
    options: [
      { id: "0.33", text: "0.33" },
      { id: "0.31", text: "0.31" },
      { id: "0", text: "0.00" },
      { id: "1", text: "1.00" },
    ],
  },
  {
    label: "unseen sum",
    prompt: "Add the four unseen row losses at these weights.",
    answer: "0.94",
    idea: "0.60 + 0.33 + 0.01 + 0.00 = 0.94. Those digits match the new bias. This total is a loss, not a weight.",
    options: [
      { id: "0.94", text: "0.94" },
      { id: "1.03", text: "1.03" },
      { id: "1", text: "1.00" },
      { id: "0.33", text: "0.33" },
    ],
  },
  {
    label: "why the cutoff matches chapter 18",
    prompt: "Why did moving w leave (3, 1) at the same loss as the bias-only step?",
    answer: "cutoff",
    idea: "At x = 3 the logit is b. Both steps landed on b = 0.94, so p at the cutoff is the same.",
    options: [
      { id: "cutoff", text: "The logit at x = 3 is b, and b matches the bias-only step" },
      { id: "wzero", text: "The joint step left w at 1" },
      { id: "label", text: "The unseen label flipped" },
      { id: "loss", text: "Unseen loss cannot change" },
    ],
  },
];

export type JointAfterRun = {
  sessionId: string;
  startedAt: number;
  answers: string[];
  choice: string | null;
  revealed: boolean;
  completedAt: number | null;
};

export function freshJointAfter(): JointAfterRun {
  return {
    sessionId: crypto.randomUUID(),
    startedAt: Date.now(),
    answers: [],
    choice: null,
    revealed: false,
    completedAt: null,
  };
}

export function parseJointAfter(raw: string | null): JointAfterRun | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as JointAfterRun;
    if (!parsed.sessionId || !Array.isArray(parsed.answers)) return null;
    if (parsed.answers.length > jointAfterQuestions.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function jointAfterCleared(run: JointAfterRun): number {
  return run.answers.filter((choice, index) => choice === jointAfterQuestions[index]?.answer).length;
}

export function jointAfterMisses(run: JointAfterRun): string[] {
  return run.answers.flatMap((choice, index) => {
    const question = jointAfterQuestions[index];
    if (!question || choice === question.answer) return [];
    return [question.label ?? question.prompt];
  });
}

export function jointAfterReply(run: JointAfterRun): string {
  const misses = jointAfterMisses(run);
  const link = "https://atlas.brohammad.tech/classical/joint-after";
  if (misses.length === 0) return `tried the loss after joint step unit. cleared it.\n${link}`;
  return `tried the loss after joint step unit. got these wrong: ${misses.join(", ")}.\n${link}`;
}