import type { Question } from "./lesson";
import { FLIP_B, cutoffAt, sumTrainingAt } from "./flip-score.ts";
import { taughtProbabilityBias, taughtRowLossBias } from "./log-bias.ts";
import { trainPoints } from "./threshold.ts";
import { WITH_W } from "./with-row.ts";
import { biasAfterThree } from "./still-up.ts";

export const FLATROW_KEY = "atlas.flatrow.v1";

/** Landing bias of chapter 28. w is still 1.13. */
export const FLAT_B = biasAfterThree(FLIP_B);

export function trainingRowsAt(bias: number): number[] {
  return trainPoints.map((point) => taughtRowLossBias(point.label, point.x, WITH_W, bias));
}

export function cutoffProbability(bias: number): number {
  return taughtProbabilityBias(3, WITH_W, bias);
}

export const flatRowStations = ["train", "vs", "cut", "p", "pay"] as const;

export const flatRowQuestions: Question[] = [
  {
    label: "training sum",
    setup: "w stays 1.13. The second rise moved b from 0.97 to 1.00. Add the rounded training losses.",
    prompt: "Training log loss at b = 1.00?",
    answer: "1.04",
    idea: "0.25 + 0.63 + 0.12 + 0.04 = 1.04. At b = 0.97 the same table was 1.03. Only (2, 0) moved, from 0.62 to 0.63.",
    options: [
      { id: "1.04", text: "1.04" },
      { id: "1.03", text: "1.03" },
      { id: "1.00", text: "1.00" },
      { id: "0.31", text: "0.31" },
    ],
  },
  {
    label: "versus b = 0.97",
    prompt: "Compared with 1.03, this training sum is?",
    answer: "higher",
    idea: "1.04 is above 1.03. The training table paid for another rise in b.",
    options: [
      { id: "higher", text: "Higher" },
      { id: "lower", text: "Lower" },
      { id: "same", text: "The same" },
      { id: "zero", text: "Zero" },
    ],
  },
  {
    label: "cutoff loss",
    prompt: "One-point log loss at (3, 1) with b = 1.00?",
    answer: "0.31",
    idea: "Same hundredths as at b = 0.97. The row that forced the step does not look better on this board.",
    options: [
      { id: "0.31", text: "0.31" },
      { id: "0.30", text: "0.30" },
      { id: "0.33", text: "0.33" },
      { id: "0.73", text: "0.73" },
    ],
  },
  {
    label: "taught probability",
    prompt: "Taught p at (3, 1) for b = 1.00?",
    answer: "0.73",
    idea: "σ(0.97) and σ(1.00) both round to 0.73. −log(0.73) stays 0.31, so the loss cannot move.",
    options: [
      { id: "0.73", text: "0.73" },
      { id: "0.74", text: "0.74" },
      { id: "0.50", text: "0.50" },
      { id: "1.00", text: "1.00" },
    ],
  },
  {
    label: "what the step bought",
    prompt: "This rise does what at hundredths?",
    answer: "paid",
    idea: "Training loss went up. The cutoff loss stayed put because the change in p was smaller than one hundredth.",
    options: [
      { id: "paid", text: "Raises training loss and leaves the cutoff loss flat" },
      { id: "both", text: "Lowers both losses" },
      { id: "cut", text: "Lowers the cutoff loss and leaves training flat" },
      { id: "free", text: "Changes neither loss" },
    ],
  },
];

export type FlatRowRun = {
  sessionId: string;
  startedAt: number;
  answers: string[];
  choice: string | null;
  revealed: boolean;
  completedAt: number | null;
};

export function freshFlatRow(): FlatRowRun {
  return {
    sessionId: crypto.randomUUID(),
    startedAt: Date.now(),
    answers: [],
    choice: null,
    revealed: false,
    completedAt: null,
  };
}

export function parseFlatRow(raw: string | null): FlatRowRun | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as FlatRowRun;
    if (!parsed.sessionId || !Array.isArray(parsed.answers)) return null;
    if (parsed.answers.length > flatRowQuestions.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function flatRowCleared(run: FlatRowRun): number {
  return run.answers.filter((choice, index) => choice === flatRowQuestions[index]?.answer).length;
}

export function flatRowMisses(run: FlatRowRun): string[] {
  return run.answers.flatMap((choice, index) => {
    const question = flatRowQuestions[index];
    if (!question || choice === question.answer) return [];
    return [question.label ?? question.prompt];
  });
}

export function flatRowReply(run: FlatRowRun): string {
  const misses = flatRowMisses(run);
  const link = "https://atlas.brohammad.tech/classical/flat-row";
  if (misses.length === 0) return `tried the flat-cutoff unit. cleared it.\n${link}`;
  return `tried the flat-cutoff unit. got these wrong: ${misses.join(", ")}.\n${link}`;
}

export function trainingBeforeFlat(): number {
  return sumTrainingAt(FLIP_B);
}

export function trainingAtFlat(): number {
  return sumTrainingAt(FLAT_B);
}

export function cutoffBeforeFlat(): number {
  return cutoffAt(FLIP_B);
}