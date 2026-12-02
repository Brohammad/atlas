import type { Question } from "./lesson";

export const CLOSED_KEY = "atlas.closed.v1";

export type ClosedPoint = { x: number; y: number };

/** Same three points as the bias unit. The worked weights w = 1, b = 2 are not the minimum. */
export const workedPoints: ClosedPoint[] = [
  { x: 1, y: 3 },
  { x: 2, y: 5 },
  { x: 4, y: 7 },
];

/** Unseen, no bias. Not the worked table. */
export const unseenPoints: ClosedPoint[] = [
  { x: 1, y: 3 },
  { x: 2, y: 5 },
];

export const WORKED_W = 1;
export const WORKED_B = 2;
export const WORKED_RATE = 0.05;

export function predictClosed(w: number, b: number, x: number): number {
  return w * x + b;
}

export function closedLoss(w: number, b: number, points: ClosedPoint[] = workedPoints): number {
  return points.reduce((sum, point) => {
    const gap = predictClosed(w, b, point.x) - point.y;
    return sum + gap * gap;
  }, 0);
}

/** ∂/∂w of Σ (ŷ − y)² with ŷ = w x + b. */
export function partialClosedW(w: number, b: number, points: ClosedPoint[] = workedPoints): number {
  return (
    2 *
    points.reduce((sum, point) => {
      const residual = predictClosed(w, b, point.x) - point.y;
      return sum + residual * point.x;
    }, 0)
  );
}

export function closedStep(w: number, partial: number, rate = WORKED_RATE): number {
  return w - rate * partial;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const next = x % y;
    x = y;
    y = next;
  }
  return x || 1;
}

export function fractionText(numerator: number, denominator: number): string {
  const sign = numerator * denominator < 0 ? "-" : "";
  const divisor = gcd(numerator, denominator);
  const top = Math.abs(numerator) / divisor;
  const bottom = Math.abs(denominator) / divisor;
  if (bottom === 1) return `${sign}${top}`;
  return `${sign}${top}/${bottom}`;
}

/** Least-squares w and b for ŷ = w x + b, as the unreduced normal-equation integers. */
export function normalEquationWeights(points: ClosedPoint[] = workedPoints): {
  wNumerator: number;
  wDenominator: number;
  bNumerator: number;
  bDenominator: number;
} {
  const n = points.length;
  const sumX = points.reduce((sum, point) => sum + point.x, 0);
  const sumY = points.reduce((sum, point) => sum + point.y, 0);
  const sumXY = points.reduce((sum, point) => sum + point.x * point.y, 0);
  const sumX2 = points.reduce((sum, point) => sum + point.x * point.x, 0);
  const denominator = n * sumX2 - sumX * sumX;
  return {
    wNumerator: n * sumXY - sumX * sumY,
    wDenominator: denominator,
    bNumerator: sumX2 * sumY - sumX * sumXY,
    bDenominator: denominator,
  };
}

export function leastSquaresW(points: ClosedPoint[] = workedPoints): number {
  const weights = normalEquationWeights(points);
  return weights.wNumerator / weights.wDenominator;
}

export function leastSquaresB(points: ClosedPoint[] = workedPoints): number {
  const weights = normalEquationWeights(points);
  return weights.bNumerator / weights.bDenominator;
}

export function leastSquaresWText(points: ClosedPoint[] = workedPoints): string {
  const weights = normalEquationWeights(points);
  return fractionText(weights.wNumerator, weights.wDenominator);
}

export function leastSquaresBText(points: ClosedPoint[] = workedPoints): string {
  const weights = normalEquationWeights(points);
  return fractionText(weights.bNumerator, weights.bDenominator);
}

/** Sum of squared errors at the least-squares weights, as a reduced fraction. */
export function leastSquaresLossText(points: ClosedPoint[] = workedPoints): string {
  const weights = normalEquationWeights(points);
  let numerator = 0;
  for (const point of points) {
    const error = weights.wNumerator * point.x + weights.bNumerator - point.y * weights.wDenominator;
    numerator += error * error;
  }
  return fractionText(numerator, weights.wDenominator * weights.wDenominator);
}

/** Through the origin: w = Σ x y / Σ x². */
export function originLeastSquares(points: ClosedPoint[] = unseenPoints): { numerator: number; denominator: number } {
  return {
    numerator: points.reduce((sum, point) => sum + point.x * point.y, 0),
    denominator: points.reduce((sum, point) => sum + point.x * point.x, 0),
  };
}

export function originLeastSquaresText(points: ClosedPoint[] = unseenPoints): string {
  const weights = originLeastSquares(points);
  return fractionText(weights.numerator, weights.denominator);
}

export const closedStations = ["weight", "bias", "step", "loss", "unseen"] as const;

const solvedW = leastSquaresWText();
const solvedB = leastSquaresBText();
const solvedLoss = leastSquaresLossText();
const oneStep = closedStep(WORKED_W, partialClosedW(WORKED_W, WORKED_B));
const unseenSolved = originLeastSquaresText();
const unseenStep = closedStep(0, partialClosedW(0, 0, unseenPoints));

export const closedQuestions: Question[] = [
  {
    label: "least-squares weight",
    setup:
      "ŷ = w x + b on (1, 3), (2, 5), and (4, 7). The normal equations give the weights that minimize the sum of squared errors. One gradient step is not that solution.",
    prompt: "What is the least-squares w?",
    answer: "9/7",
    idea: `w = ${solvedW} and b = ${solvedB}. The worked example w = 1 is not the minimum. One update from w = 1 at rate 0.05 lands on ${oneStep}, which is not ${solvedW}. 2 is the bias, not the weight.`,
    options: [
      { id: "9/7", text: "9/7" },
      { id: "1", text: "1, the worked example." },
      { id: "1.6", text: "1.6, one descent step." },
      { id: "2", text: "2" },
    ],
  },
  {
    label: "least-squares bias",
    setup: "Same three points and the same normal equations.",
    prompt: "What is the least-squares b?",
    answer: "2",
    idea: `b = ${solvedB}. The weight that goes with it is ${solvedW}, not 2. 0 would drop the bias. 1 is the worked-example weight.`,
    options: [
      { id: "2", text: "2" },
      { id: "9/7", text: "9/7" },
      { id: "0", text: "0" },
      { id: "1", text: "1" },
    ],
  },
  {
    label: "one step is not the solution",
    setup: `Start at w = 1, b = 2. ∂L/∂w = ${partialClosedW(WORKED_W, WORKED_B)}. Rate ${WORKED_RATE}. One descent update sets w to ${oneStep}. The normal equations set w to ${solvedW}.`,
    prompt: "Which number is the least-squares weight?",
    answer: "9/7",
    idea: `${oneStep} is one step along the gradient, not the minimum. ${solvedW} is the closed form. 1 is where the step started. ${partialClosedW(WORKED_W, WORKED_B)} is the partial, not a weight.`,
    options: [
      { id: "9/7", text: "9/7" },
      { id: "1.6", text: "1.6" },
      { id: "1", text: "1" },
      { id: "-12", text: "−12" },
    ],
  },
  {
    label: "closed-form loss",
    setup: `Loss at w = 1, b = 2 is ${closedLoss(WORKED_W, WORKED_B)}. Loss at the least-squares weights is the sum of squared errors on the same three points.`,
    prompt: "What is the least-squares loss?",
    answer: "2/7",
    idea: `The squared errors sum to ${solvedLoss}, which is smaller than ${closedLoss(WORKED_W, WORKED_B)}. 0 would mean the line hits every point. ${solvedW} is the weight, not the loss.`,
    options: [
      { id: "2/7", text: "2/7" },
      { id: "2", text: "2" },
      { id: "0", text: "0" },
      { id: "9/7", text: "9/7" },
    ],
  },
  {
    label: "unseen closed form",
    setup: `A new model with no bias: ŷ = w x. Points (1, 3) and (2, 5), not the table above. The least-squares weight is Σ x y / Σ x². One step from w = 0 at rate ${WORKED_RATE} lands on ${unseenStep}.`,
    prompt: "What is the least-squares weight?",
    answer: "13/5",
    idea: `Σ x y / Σ x² = ${unseenSolved}. ${unseenStep} is one gradient step, not the formula. 13 is the numerator alone. 5 is the denominator alone.`,
    options: [
      { id: "13/5", text: "13/5" },
      { id: "1.3", text: "1.3" },
      { id: "13", text: "13" },
      { id: "5", text: "5" },
    ],
  },
];

export type ClosedRun = {
  sessionId: string;
  startedAt: number;
  answers: string[];
  choice: string | null;
  revealed: boolean;
  completedAt: number | null;
};

export function freshClosed(): ClosedRun {
  return {
    sessionId: crypto.randomUUID(),
    startedAt: Date.now(),
    answers: [],
    choice: null,
    revealed: false,
    completedAt: null,
  };
}

export function parseClosed(raw: string | null): ClosedRun | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as ClosedRun;
    if (!parsed.sessionId || !Array.isArray(parsed.answers)) return null;
    if (parsed.answers.length > closedQuestions.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function closedCleared(run: ClosedRun): number {
  return run.answers.filter((choice, index) => choice === closedQuestions[index]?.answer).length;
}

export function closedMisses(run: ClosedRun): string[] {
  return run.answers.flatMap((choice, index) => {
    const question = closedQuestions[index];
    if (!question || choice === question.answer) return [];
    return [question.label ?? question.prompt];
  });
}

export function closedReply(run: ClosedRun): string {
  const misses = closedMisses(run);
  const link = "https://atlas.brohammad.tech/classical/closed";
  if (misses.length === 0) return `tried the closed-form unit. cleared it.\n${link}`;
  return `tried the closed-form unit. got these wrong: ${misses.join(", ")}.\n${link}`;
}
