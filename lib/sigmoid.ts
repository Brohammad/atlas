import type { Question } from "./lesson";
import { WORKED_THRESHOLD } from "./threshold.ts";

export const SIGMOID_KEY = "atlas.sigmoid.v1";

export function sigmoid(z: number): number {
  return 1 / (1 + Math.exp(-z));
}

/** Same cutoff as chapter 1, as a logit: z = x − T. */
export function logitScore(x: number, center: number = WORKED_THRESHOLD): number {
  return x - center;
}

export function probabilityPositive(x: number, center: number = WORKED_THRESHOLD): number {
  return sigmoid(logitScore(x, center));
}

/** Rounded to hundredths for MCQ answers. */
export function taughtProbability(x: number, center: number = WORKED_THRESHOLD): number {
  return Math.round(probabilityPositive(x, center) * 100) / 100;
}

export const sigmoidStations = ["mid", "high", "low", "hard", "why"] as const;

export const sigmoidQuestions: Question[] = [
  {
    label: "σ(0)",
    setup: "σ(z) = 1 ÷ (1 + e^(−z)). For the soft model P(1 | x) = σ(x − 3).",
    prompt: "What is σ(0), the score at x = 3?",
    answer: "0.5",
    idea: "At the cutoff the logit is zero. The sigmoid is exactly one half.",
    options: [
      { id: "0.5", text: "0.5" },
      { id: "0.73", text: "0.73" },
      { id: "0.27", text: "0.27" },
      { id: "1", text: "1" },
    ],
  },
  {
    label: "σ(1)",
    setup: "x = 4. The logit is 4 − 3 = 1.",
    prompt: "Rounded to hundredths, what is P(label 1 | x)?",
    answer: "0.73",
    idea: "σ(1) is about 0.73. One would be x far past the cutoff. 0.5 is the midpoint at x = 3.",
    options: [
      { id: "0.73", text: "0.73" },
      { id: "0.5", text: "0.5" },
      { id: "0.27", text: "0.27" },
      { id: "1", text: "1" },
    ],
  },
  {
    label: "σ(−1)",
    setup: "x = 2. The logit is 2 − 3 = −1.",
    prompt: "Rounded to hundredths, what is P(label 1 | x)?",
    answer: "0.27",
    idea: "σ(−1) is about 0.27. The point still leans negative. 0.73 belongs to x = 4.",
    options: [
      { id: "0.27", text: "0.27" },
      { id: "0.73", text: "0.73" },
      { id: "0.5", text: "0.5" },
      { id: "0", text: "0" },
    ],
  },
  {
    label: "hard vs soft at x = 2",
    setup: "Hard rule: predict 1 when x ≥ 3. Soft: predict 1 when σ(x − 3) ≥ 0.5.",
    prompt: "Both models at x = 2 — what happens?",
    answer: "both0",
    idea: "Hard score is 0. Soft probability is about 0.27, still below 0.5. They agree on the class.",
    options: [
      { id: "both0", text: "Both predict label 0" },
      { id: "hard0-soft1", text: "Hard predicts 0, soft predicts 1" },
      { id: "both1", text: "Both predict label 1" },
      { id: "disagree-high", text: "They disagree; soft is above 0.9" },
    ],
  },
  {
    label: "why soften",
    prompt: "What does the soft score add on top of a hard threshold?",
    answer: "grade",
    idea: "You keep a number between zero and one for ranking and calibration. Accuracy alone is chapter 3, not this lesson.",
    options: [
      { id: "grade", text: "A graded chance, not only 0 or 1" },
      { id: "accuracy", text: "Higher training accuracy by default" },
      { id: "leak", text: "Automatic fix for target leakage" },
      { id: "scale", text: "Feature scaling without touching x" },
    ],
  },
];

export type SigmoidRun = {
  sessionId: string;
  startedAt: number;
  answers: string[];
  choice: string | null;
  revealed: boolean;
  completedAt: number | null;
};

export function freshSigmoid(): SigmoidRun {
  return {
    sessionId: crypto.randomUUID(),
    startedAt: Date.now(),
    answers: [],
    choice: null,
    revealed: false,
    completedAt: null,
  };
}

export function parseSigmoid(raw: string | null): SigmoidRun | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as SigmoidRun;
    if (!parsed.sessionId || !Array.isArray(parsed.answers)) return null;
    if (parsed.answers.length > sigmoidQuestions.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function sigmoidCleared(run: SigmoidRun): number {
  return run.answers.filter((choice, index) => choice === sigmoidQuestions[index]?.answer).length;
}

export function sigmoidMisses(run: SigmoidRun): string[] {
  return run.answers.flatMap((choice, index) => {
    const question = sigmoidQuestions[index];
    if (!question || choice === question.answer) return [];
    return [question.label ?? question.prompt];
  });
}

export function sigmoidReply(run: SigmoidRun): string {
  const misses = sigmoidMisses(run);
  const link = "https://atlas.brohammad.tech/classical/sigmoid";
  if (misses.length === 0) return `tried the sigmoid unit. cleared it.\n${link}`;
  return `tried the sigmoid unit. got these wrong: ${misses.join(", ")}.\n${link}`;
}