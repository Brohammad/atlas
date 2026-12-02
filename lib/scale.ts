import type { Question } from "./lesson";

export const SCALE_KEY = "atlas.scale.v1";

export type ScalePoint = { x1: number; x2: number; y: number };

/** x2 is ten times x1. Least-squares weights are w1 = 1, w2 = 0.2. */
export const rawPoints: ScalePoint[] = [
  { x1: 1, x2: 10, y: 3 },
  { x1: 2, x2: 20, y: 6 },
];

export const SCALE_DIVISOR = 10;
export const SCALE_RATE = 0.02;
export const TARGET_W1 = 1;
export const TARGET_W2 = 0.2;

export function scaledPoints(points: ScalePoint[] = rawPoints): ScalePoint[] {
  return points.map((point) => ({ ...point, x2: point.x2 / SCALE_DIVISOR }));
}

export function predictScale(w1: number, w2: number, point: ScalePoint): number {
  return w1 * point.x1 + w2 * point.x2;
}

export function scaleLoss(w1: number, w2: number, points: ScalePoint[] = rawPoints): number {
  return points.reduce((sum, point) => {
    const gap = predictScale(w1, w2, point) - point.y;
    return sum + gap * gap;
  }, 0);
}

/** ∂/∂w of Σ (ŷ − y)². Same factor of two as the two-input unit, with bias 0. */
export function partialScale(
  feature: "x1" | "x2",
  w1: number,
  w2: number,
  points: ScalePoint[] = rawPoints,
): number {
  return (
    2 *
    points.reduce((sum, point) => {
      const residual = predictScale(w1, w2, point) - point.y;
      return sum + residual * (feature === "x1" ? point.x1 : point.x2);
    }, 0)
  );
}

export function scaleStep(w: number, partial: number, rate = SCALE_RATE): number {
  return w - rate * partial;
}

export function formatMeasure(value: number): string {
  const tenths = Math.round(value * 10) / 10;
  if (Math.abs(value - tenths) < 1e-6) {
    return Number.isInteger(tenths) ? String(tenths) : tenths.toFixed(1);
  }
  return String(value);
}

export const scaleStations = ["partial", "step", "loss", "divide", "scaled"] as const;

const rawPartialW1 = partialScale("x1", 0, 0);
const rawPartialW2 = partialScale("x2", 0, 0);
const steppedW1 = scaleStep(0, rawPartialW1);
const steppedW2 = scaleStep(0, rawPartialW2);
const originLoss = scaleLoss(0, 0);
const steppedLoss = scaleLoss(steppedW1, steppedW2);
const scaled = scaledPoints();
const scaledPartialW1 = partialScale("x1", 0, 0, scaled);
const scaledPartialW2 = partialScale("x2", 0, 0, scaled);
const scaledW1 = scaleStep(0, scaledPartialW1);
const scaledW2 = scaleStep(0, scaledPartialW2);
const scaledLossAfter = scaleLoss(scaledW1, scaledW2, scaled);

export const scaleQuestions: Question[] = [
  {
    label: "which partial is larger",
    setup:
      "The model is ŷ = w1 x1 + w2 x2, with no bias. Start at w1 = 0 and w2 = 0. The points are (1, 10, 3) and (2, 20, 6). A partial of the sum of squared errors is 2 Σ (ŷ − y) times that feature.",
    prompt: "Which partial has the larger magnitude?",
    answer: "w2",
    idea: `∂L/∂w1 = ${formatMeasure(rawPartialW1)} and ∂L/∂w2 = ${formatMeasure(rawPartialW2)}. x2 is ten times x1 on every row, so its partial is ten times larger. They are not equal. The least-squares weight 0.2 is not a partial.`,
    options: [
      { id: "w2", text: "∂L/∂w2. Magnitude 300." },
      { id: "w1", text: "∂L/∂w1. Magnitude 30." },
      { id: "tie", text: "They match, because both weights start at 0." },
      { id: "target", text: "∂L/∂w2 is 0.2, the least-squares weight." },
    ],
  },
  {
    label: "w2 after one step",
    setup: `Rate ${formatMeasure(SCALE_RATE)}. One update is w ← w − rate × partial. ∂L/∂w1 = ${formatMeasure(rawPartialW1)} and ∂L/∂w2 = ${formatMeasure(rawPartialW2)}.`,
    prompt: "What is w2 after that one step?",
    answer: "6",
    idea: `0 − ${formatMeasure(SCALE_RATE)} × (${formatMeasure(rawPartialW2)}) = ${formatMeasure(steppedW2)}. The same rate moves w1 by only ${formatMeasure(steppedW1)}. The least-squares w2 is 0.2, not ${formatMeasure(steppedW2)}. 300 is the partial before the step.`,
    options: [
      { id: "6", text: "6" },
      { id: "0.6", text: "0.6" },
      { id: "0.2", text: "0.2" },
      { id: "300", text: "300" },
    ],
  },
  {
    label: "whether the loss fell",
    setup: `After that step, w1 = ${formatMeasure(steppedW1)} and w2 = ${formatMeasure(steppedW2)}. Loss at the origin was ${formatMeasure(originLoss)}. Loss is the sum of squared errors.`,
    prompt: "What happened to the loss?",
    answer: "rose",
    idea: `Predictions are ${formatMeasure(predictScale(steppedW1, steppedW2, rawPoints[0]!))} and ${formatMeasure(predictScale(steppedW1, steppedW2, rawPoints[1]!))}. The loss goes from ${formatMeasure(originLoss)} to ${formatMeasure(steppedLoss)}. w2 stepped to ${formatMeasure(steppedW2)} while the least-squares weight is 0.2.`,
    options: [
      { id: "rose", text: "It rose. w2 jumped far past 0.2." },
      { id: "fell", text: "It fell. A descent step always reduces the loss." },
      { id: "same", text: "It stayed 45." },
      { id: "zero", text: "It became 0. Two points determine two weights." },
    ],
  },
  {
    label: "which column to divide",
    setup:
      "x2 is 10 and 20. x1 is 1 and 2. The rate that moves w1 by 0.6 moves w2 by 6.",
    prompt: "What do you change before the next step?",
    answer: "x2",
    idea: "Divide x2 by 10 so the columns share a magnitude. Dividing x1 makes the mismatch worse. Raising the rate makes the jump in w2 larger. Dropping x2 throws away a column the labels use: y = x1 + 0.2 x2.",
    options: [
      { id: "x2", text: "Divide x2 by 10." },
      { id: "x1", text: "Divide x1 by 10." },
      { id: "rate", text: "Raise the rate above 0.02." },
      { id: "drop", text: "Drop x2 and fit w1 alone." },
    ],
  },
  {
    label: "scaled step",
    setup: `x2 is replaced by x2 / ${SCALE_DIVISOR}, so the rows are (1, 1, 3) and (2, 2, 6). Both partials at the origin are ${formatMeasure(scaledPartialW1)}. The same rate ${formatMeasure(SCALE_RATE)} is used once.`,
    prompt: "What does that step do?",
    answer: "both",
    idea: `Each weight moves by ${formatMeasure(scaledW1)}. Loss goes from ${formatMeasure(originLoss)} to ${formatMeasure(scaledLossAfter)}. It does not send a weight to 6. It does not finish at the scaled least-squares weights 1 and 2. The loss does not rise.`,
    options: [
      { id: "both", text: "Both weights move by 0.6, and the loss falls from 45 to 16.2." },
      { id: "explode", text: "w2 still jumps to 6." },
      { id: "done", text: "Both weights land on the least-squares solution." },
      { id: "rose", text: "The loss rises, same as the raw table." },
    ],
  },
];

export type ScaleRun = {
  sessionId: string;
  startedAt: number;
  answers: string[];
  choice: string | null;
  revealed: boolean;
  completedAt: number | null;
};

export function freshScale(): ScaleRun {
  return {
    sessionId: crypto.randomUUID(),
    startedAt: Date.now(),
    answers: [],
    choice: null,
    revealed: false,
    completedAt: null,
  };
}

export function parseScale(raw: string | null): ScaleRun | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as ScaleRun;
    if (!parsed.sessionId || !Array.isArray(parsed.answers)) return null;
    if (parsed.answers.length > scaleQuestions.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function scaleCleared(run: ScaleRun): number {
  return run.answers.filter((choice, index) => choice === scaleQuestions[index]?.answer).length;
}

export function scaleMisses(run: ScaleRun): string[] {
  return run.answers.flatMap((choice, index) => {
    const question = scaleQuestions[index];
    if (!question || choice === question.answer) return [];
    return [question.label ?? question.prompt];
  });
}

export function scaleReply(run: ScaleRun): string {
  const misses = scaleMisses(run);
  const link = "https://atlas.brohammad.tech/classical/scale";
  if (misses.length === 0) return `tried the feature scale unit. cleared it.\n${link}`;
  return `tried the feature scale unit. got these wrong: ${misses.join(", ")}.\n${link}`;
}
