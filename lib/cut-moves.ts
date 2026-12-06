import type { Question } from "./lesson";
import { cutoffAt, sumTrainingAt } from "./flip-score.ts";
import { taughtProbabilityBias } from "./log-bias.ts";
import { WITH_W } from "./with-row.ts";
import { FLAT_B } from "./flat-row.ts";
import { biasAfterThree, taughtThreeAt } from "./still-up.ts";

export const CUTMOVES_KEY = "atlas.cutmoves.v1";

/** Landing bias of this chapter's step. Starts from the flat cutoff at b = 1.00. */
export const MOVE_B = biasAfterThree(FLAT_B);

export const cutMovesStations = ["grad", "b", "cut", "train", "see"] as const;

export const cutMovesQuestions: Question[] = [
  {
    label: "gradient at b = 1.00",
    setup: "w stays 1.13. At b = 1.00 the cutoff loss was still 0.31. Recompute the three-copy gradient and step again.",
    prompt: "Three-copy ∂L/∂b at b = 1.00?",
    answer: "-0.26",
    idea: "0.55 + 3×(−0.27) = −0.26. It shrank from −0.30 and is still negative.",
    options: [
      { id: "-0.26", text: "−0.26" },
      { id: "-0.30", text: "−0.30" },
      { id: "0", text: "0" },
      { id: "0.26", text: "0.26" },
    ],
  },
  {
    label: "new b",
    prompt: "b ← b − 0.1 × ∂L/∂b from 1.00. New b?",
    answer: "1.03",
    idea: "1.00 − 0.1×(−0.26) = 1.026, which rounds to 1.03.",
    options: [
      { id: "1.03", text: "1.03" },
      { id: "1.00", text: "1.00" },
      { id: "0.97", text: "0.97" },
      { id: "1.26", text: "1.26" },
    ],
  },
  {
    label: "cutoff loss",
    prompt: "One-point log loss at (3, 1) with b = 1.03?",
    answer: "0.30",
    idea: "p now rounds to 0.74, so −log p is 0.30. At b = 1.00, p was 0.73 and the loss was 0.31.",
    options: [
      { id: "0.30", text: "0.30" },
      { id: "0.31", text: "0.31" },
      { id: "0.74", text: "0.74" },
      { id: "1.03", text: "1.03" },
    ],
  },
  {
    label: "training sum",
    prompt: "Training log loss at b = 1.03?",
    answer: "1.06",
    idea: "0.26 + 0.65 + 0.11 + 0.04 = 1.06. At b = 1.00 the sum was 1.04.",
    options: [
      { id: "1.06", text: "1.06" },
      { id: "1.04", text: "1.04" },
      { id: "1.03", text: "1.03" },
      { id: "0.30", text: "0.30" },
    ],
  },
  {
    label: "what became visible",
    prompt: "Compared with the flat step, this one does what?",
    answer: "see",
    idea: "The cutoff loss finally drops a hundredth, from 0.31 to 0.30. Training loss rises again, from 1.04 to 1.06.",
    options: [
      { id: "see", text: "Moves the cutoff loss, and training pays more" },
      { id: "flat", text: "Leaves both losses where they were" },
      { id: "free", text: "Lowers the cutoff loss for free" },
      { id: "train", text: "Lowers training loss and raises the cutoff" },
    ],
  },
];

export type CutMovesRun = {
  sessionId: string;
  startedAt: number;
  answers: string[];
  choice: string | null;
  revealed: boolean;
  completedAt: number | null;
};

export function freshCutMoves(): CutMovesRun {
  return {
    sessionId: crypto.randomUUID(),
    startedAt: Date.now(),
    answers: [],
    choice: null,
    revealed: false,
    completedAt: null,
  };
}

export function parseCutMoves(raw: string | null): CutMovesRun | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as CutMovesRun;
    if (!parsed.sessionId || !Array.isArray(parsed.answers)) return null;
    if (parsed.answers.length > cutMovesQuestions.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function cutMovesCleared(run: CutMovesRun): number {
  return run.answers.filter((choice, index) => choice === cutMovesQuestions[index]?.answer).length;
}

export function cutMovesMisses(run: CutMovesRun): string[] {
  return run.answers.flatMap((choice, index) => {
    const question = cutMovesQuestions[index];
    if (!question || choice === question.answer) return [];
    return [question.label ?? question.prompt];
  });
}

export function cutMovesReply(run: CutMovesRun): string {
  const misses = cutMovesMisses(run);
  const link = "https://atlas.brohammad.tech/classical/cut-moves";
  if (misses.length === 0) return `tried the cutoff-moves unit. cleared it.\n${link}`;
  return `tried the cutoff-moves unit. got these wrong: ${misses.join(", ")}.\n${link}`;
}

export function taughtMoveGrad(): number {
  return taughtThreeAt(FLAT_B);
}

export function cutoffProbabilityAt(bias: number): number {
  return taughtProbabilityBias(3, WITH_W, bias);
}

export function trainingAtMove(): number {
  return sumTrainingAt(MOVE_B);
}

export function cutoffAtMove(): number {
  return cutoffAt(MOVE_B);
}