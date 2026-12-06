import type { Question } from "./lesson";
import { taughtRowLossBias } from "./log-bias.ts";
import { trainPoints, type ThresholdPoint } from "./threshold.ts";
import { WITH_B, WITH_W } from "./with-row.ts";
import { biasAfterCopies } from "./flip-step.ts";

export const FLIPSCORE_KEY = "atlas.flipscore.v1";

export const FLIP_B = biasAfterCopies(3);

export function sumTrainingAt(bias: number, points: readonly ThresholdPoint[] = trainPoints): number {
  const total = points.reduce((sum, point) => sum + taughtRowLossBias(point.label, point.x, WITH_W, bias), 0);
  return Math.round(total * 100) / 100;
}

export function cutoffAt(bias: number): number {
  return taughtRowLossBias(1, 3, WITH_W, bias);
}

export const flipScoreStations = ["train", "vs", "cut", "better", "trade"] as const;

export const flipScoreQuestions: Question[] = [
  {
    label: "training sum",
    setup: "w stays 1.13. Three copies moved b from 0.94 to 0.97. Add the rounded training losses.",
    prompt: "Training log loss at b = 0.97?",
    answer: "1.03",
    idea: "0.25 + 0.62 + 0.12 + 0.04 = 1.03. At b = 0.94 the same table was 1.00.",
    options: [
      { id: "1.03", text: "1.03" },
      { id: "1", text: "1.00" },
      { id: "0.97", text: "0.97" },
      { id: "0.31", text: "0.31" },
    ],
  },
  {
    label: "versus b = 0.94",
    prompt: "Compared with 1.00, this training sum is?",
    answer: "higher",
    idea: "1.03 is above 1.00. Raising b helped the repeated cutoff row and cost the training table.",
    options: [
      { id: "higher", text: "Higher" },
      { id: "lower", text: "Lower" },
      { id: "same", text: "The same" },
      { id: "zero", text: "Zero" },
    ],
  },
  {
    label: "cutoff loss",
    prompt: "One-point log loss at (3, 1) with b = 0.97?",
    answer: "0.31",
    idea: "p is about 0.73, so −log p is about 0.31. At b = 0.94 it was 0.33.",
    options: [
      { id: "0.31", text: "0.31" },
      { id: "0.33", text: "0.33" },
      { id: "0.73", text: "0.73" },
      { id: "1.03", text: "1.03" },
    ],
  },
  {
    label: "versus 0.33",
    prompt: "Compared with 0.33, the cutoff row is?",
    answer: "better",
    idea: "0.31 is lower. This is the first step in this arc that makes (3, 1) better.",
    options: [
      { id: "better", text: "Better" },
      { id: "worse", text: "Worse" },
      { id: "same", text: "Unchanged" },
      { id: "zero", text: "Now zero" },
    ],
  },
  {
    label: "the trade",
    prompt: "Repeating (3, 1) until b rises does what?",
    answer: "trade",
    idea: "The cutoff loss falls and the training loss rises. Upweighting one row spends fit on the rows you did not repeat.",
    options: [
      { id: "trade", text: "Helps that row and hurts the training sum" },
      { id: "both", text: "Lowers both losses" },
      { id: "neither", text: "Changes neither loss" },
      { id: "train", text: "Helps training and hurts the cutoff" },
    ],
  },
];

export type FlipScoreRun = {
  sessionId: string;
  startedAt: number;
  answers: string[];
  choice: string | null;
  revealed: boolean;
  completedAt: number | null;
};

export function freshFlipScore(): FlipScoreRun {
  return {
    sessionId: crypto.randomUUID(),
    startedAt: Date.now(),
    answers: [],
    choice: null,
    revealed: false,
    completedAt: null,
  };
}

export function parseFlipScore(raw: string | null): FlipScoreRun | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as FlipScoreRun;
    if (!parsed.sessionId || !Array.isArray(parsed.answers)) return null;
    if (parsed.answers.length > flipScoreQuestions.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function flipScoreCleared(run: FlipScoreRun): number {
  return run.answers.filter((choice, index) => choice === flipScoreQuestions[index]?.answer).length;
}

export function flipScoreMisses(run: FlipScoreRun): string[] {
  return run.answers.flatMap((choice, index) => {
    const question = flipScoreQuestions[index];
    if (!question || choice === question.answer) return [];
    return [question.label ?? question.prompt];
  });
}

export function flipScoreReply(run: FlipScoreRun): string {
  const misses = flipScoreMisses(run);
  const link = "https://atlas.brohammad.tech/classical/flip-score";
  if (misses.length === 0) return `tried the three-copy score unit. cleared it.\n${link}`;
  return `tried the three-copy score unit. got these wrong: ${misses.join(", ")}.\n${link}`;
}

export function trainingBefore(): number {
  return sumTrainingAt(WITH_B);
}