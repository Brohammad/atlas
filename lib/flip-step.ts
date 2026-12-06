import type { Question } from "./lesson";
import { WORKED_LOG_LR } from "./log-step.ts";
import { WITH_B } from "./with-row.ts";
import { gradCopies, taughtCopies } from "./flip-count.ts";

export const FLIPSTEP_KEY = "atlas.flipstep.v1";

/** Three copies make a step large enough to show up at hundredths. Two do not. */
export const VISIBLE_COPIES = 3;

export function biasAfterCopies(copies: number, lr: number = WORKED_LOG_LR): number {
  return Math.round((WITH_B - lr * gradCopies(copies)) * 100) / 100;
}

export const flipStepStations = ["grad", "b", "sign", "size", "why"] as const;

export const flipStepQuestions: Question[] = [
  {
    label: "three copies",
    setup: "Two copies flip the sign, but 0.1 × 0.05 = 0.005, smaller than one hundredth. Use three copies so the step shows.",
    prompt: "∂L/∂b with three copies of (3, 1)?",
    answer: "-0.33",
    idea: "0.51 + 3×(−0.28) = −0.33. Two copies were only −0.05.",
    options: [
      { id: "-0.33", text: "−0.33" },
      { id: "-0.05", text: "−0.05" },
      { id: "0.23", text: "0.23" },
      { id: "0.33", text: "0.33" },
    ],
  },
  {
    label: "new b",
    prompt: "b ← b − 0.1 × ∂L/∂b from 0.94. New b?",
    answer: "0.97",
    idea: "0.94 − 0.1×(−0.33) = 0.973, which rounds to 0.97. w stays 1.13.",
    options: [
      { id: "0.97", text: "0.97" },
      { id: "0.91", text: "0.91" },
      { id: "0.94", text: "0.94" },
      { id: "0.89", text: "0.89" },
    ],
  },
  {
    label: "direction",
    prompt: "This step does what to b?",
    answer: "up",
    idea: "The gradient is negative, so subtracting it raises b. Chapters 21 and 24 lowered b.",
    options: [
      { id: "up", text: "Raises b" },
      { id: "down", text: "Lowers b" },
      { id: "same", text: "Leaves b at 0.94" },
      { id: "w", text: "Raises w instead" },
    ],
  },
  {
    label: "size of the step",
    prompt: "0.1 × 0.33 is about?",
    answer: "0.03",
    idea: "About 0.03, so b moves from 0.94 to 0.97. The two-copy step was about 0.005.",
    options: [
      { id: "0.03", text: "0.03" },
      { id: "0.005", text: "0.005" },
      { id: "0.33", text: "0.33" },
      { id: "0.1", text: "0.10" },
    ],
  },
  {
    label: "why three copies",
    prompt: "Why step on three copies instead of the two that already flip the sign?",
    answer: "see",
    idea: "Two copies move b by about half a hundredth, which rounds back to 0.94. Three copies move it by about 0.03.",
    options: [
      { id: "see", text: "So the new b shows up at hundredths" },
      { id: "sign", text: "Because two copies do not flip the sign" },
      { id: "w", text: "Because three copies change w" },
      { id: "zero", text: "Because three copies make the gradient 0" },
    ],
  },
];

export type FlipStepRun = {
  sessionId: string;
  startedAt: number;
  answers: string[];
  choice: string | null;
  revealed: boolean;
  completedAt: number | null;
};

export function freshFlipStep(): FlipStepRun {
  return {
    sessionId: crypto.randomUUID(),
    startedAt: Date.now(),
    answers: [],
    choice: null,
    revealed: false,
    completedAt: null,
  };
}

export function parseFlipStep(raw: string | null): FlipStepRun | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as FlipStepRun;
    if (!parsed.sessionId || !Array.isArray(parsed.answers)) return null;
    if (parsed.answers.length > flipStepQuestions.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function flipStepCleared(run: FlipStepRun): number {
  return run.answers.filter((choice, index) => choice === flipStepQuestions[index]?.answer).length;
}

export function flipStepMisses(run: FlipStepRun): string[] {
  return run.answers.flatMap((choice, index) => {
    const question = flipStepQuestions[index];
    if (!question || choice === question.answer) return [];
    return [question.label ?? question.prompt];
  });
}

export function flipStepReply(run: FlipStepRun): string {
  const misses = flipStepMisses(run);
  const link = "https://atlas.brohammad.tech/classical/flip-step";
  if (misses.length === 0) return `tried the three-copy step unit. cleared it.\n${link}`;
  return `tried the three-copy step unit. got these wrong: ${misses.join(", ")}.\n${link}`;
}

export function taughtThree(): number {
  return taughtCopies(VISIBLE_COPIES);
}