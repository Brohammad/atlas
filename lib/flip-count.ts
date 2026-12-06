import type { Question } from "./lesson";
import { againGradB } from "./joint-again.ts";
import { partialLogLossBJoint } from "./joint-step.ts";
import { WITH_B, WITH_W } from "./with-row.ts";

export const FLIPCOUNT_KEY = "atlas.flipcount.v1";

const cutoff = { x: 3, label: 1 } as const;

/**
 * Training ∂L/∂b plus n copies of the cutoff row.
 * n = 1 is chapter 23. Extra copies upweight that one point.
 */
export function gradCopies(copies: number): number {
  return againGradB() + copies * partialLogLossBJoint(cutoff, WITH_W, WITH_B);
}

export function taughtCopies(copies: number): number {
  return Math.round(gradCopies(copies) * 100) / 100;
}

/** Smallest whole number of cutoff copies that makes ∂L/∂b negative. */
export function copiesToFlip(): number {
  for (let copies = 0; copies < 20; copies += 1) {
    if (gradCopies(copies) < 0) return copies;
  }
  return 20;
}

export const flipCountStations = ["two", "count", "one", "mean", "why"] as const;

export const flipCountQuestions: Question[] = [
  {
    label: "two copies",
    setup: "Stay at w = 1.13, b = 0.94. Training ∂L/∂b ≈ 0.51. Each copy of (3, 1) adds about −0.28.",
    prompt: "Training plus two copies, rounded to hundredths?",
    answer: "-0.05",
    idea: "0.51 + 2×(−0.28) = −0.05. One copy, from chapter 23, was still +0.23.",
    options: [
      { id: "-0.05", text: "−0.05" },
      { id: "0.23", text: "0.23" },
      { id: "-0.28", text: "−0.28" },
      { id: "0.51", text: "0.51" },
    ],
  },
  {
    label: "smallest count that flips",
    prompt: "Smallest whole number of copies that makes ∂L/∂b negative?",
    answer: "2",
    idea: "One copy leaves +0.23. Two copies cross to −0.05. Three would also be negative, and it is not the smallest.",
    options: [
      { id: "2", text: "2" },
      { id: "1", text: "1" },
      { id: "3", text: "3" },
      { id: "0", text: "0" },
    ],
  },
  {
    label: "one copy",
    prompt: "The single copy from chapter 23 does what to the sign?",
    answer: "keeps",
    idea: "0.23 is still positive, so a step on that total still lowers b.",
    options: [
      { id: "keeps", text: "Leaves ∂L/∂b positive" },
      { id: "flips", text: "Makes ∂L/∂b negative" },
      { id: "zero", text: "Sets ∂L/∂b to 0" },
      { id: "w", text: "Flips the sign of ∂L/∂w" },
    ],
  },
  {
    label: "what a copy is",
    prompt: "Putting the cutoff row in twice means what?",
    answer: "twice",
    idea: "The sum contains that point twice. It is the same row, counted again, not a new x.",
    options: [
      { id: "twice", text: "(3, 1) is added twice" },
      { id: "newx", text: "A new point at x = 6" },
      { id: "label", text: "The label flips to 0" },
      { id: "lr", text: "The learning rate doubles" },
    ],
  },
  {
    label: "why the second copy flips",
    prompt: "Why does the second copy change the sign when the first did not?",
    answer: "beat",
    idea: "Two times −0.28 is −0.56, which beats +0.51. One times −0.28 does not.",
    options: [
      { id: "beat", text: "−0.56 beats +0.51, and −0.28 does not" },
      { id: "w", text: "The second copy changes w" },
      { id: "zero", text: "The training gradient becomes 0" },
      { id: "b", text: "b is already negative" },
    ],
  },
];

export type FlipCountRun = {
  sessionId: string;
  startedAt: number;
  answers: string[];
  choice: string | null;
  revealed: boolean;
  completedAt: number | null;
};

export function freshFlipCount(): FlipCountRun {
  return {
    sessionId: crypto.randomUUID(),
    startedAt: Date.now(),
    answers: [],
    choice: null,
    revealed: false,
    completedAt: null,
  };
}

export function parseFlipCount(raw: string | null): FlipCountRun | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as FlipCountRun;
    if (!parsed.sessionId || !Array.isArray(parsed.answers)) return null;
    if (parsed.answers.length > flipCountQuestions.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function flipCountCleared(run: FlipCountRun): number {
  return run.answers.filter((choice, index) => choice === flipCountQuestions[index]?.answer).length;
}

export function flipCountMisses(run: FlipCountRun): string[] {
  return run.answers.flatMap((choice, index) => {
    const question = flipCountQuestions[index];
    if (!question || choice === question.answer) return [];
    return [question.label ?? question.prompt];
  });
}

export function flipCountReply(run: FlipCountRun): string {
  const misses = flipCountMisses(run);
  const link = "https://atlas.brohammad.tech/classical/flip-count";
  if (misses.length === 0) return `tried the flip-count unit. cleared it.\n${link}`;
  return `tried the flip-count unit. got these wrong: ${misses.join(", ")}.\n${link}`;
}