/** Open classification units after the regression track. */
export type ClassificationPathStep = { href: string; label: string };

export const CLASSIFICATION_PATH_STEPS: ClassificationPathStep[] = [
  { href: "/classical/threshold", label: "A threshold" },
  { href: "/classical/confusion", label: "Confusion matrix" },
  { href: "/classical/accuracy", label: "Accuracy vs cost" },
  { href: "/classical/precision", label: "Precision and recall" },
  { href: "/classical/unseen", label: "Unseen threshold" },
  { href: "/classical/f1", label: "F1 score" },
  { href: "/classical/sigmoid", label: "A sigmoid" },
  { href: "/classical/log-loss", label: "Log loss" },
  { href: "/classical/train-logloss", label: "Training log loss" },
  { href: "/classical/log-step", label: "One log loss step" },
  { href: "/classical/log-after", label: "Loss after step" },
  { href: "/classical/unseen-logloss", label: "Unseen log loss" },
  { href: "/classical/unseen-grad", label: "Unseen gradient" },
  { href: "/classical/log-second", label: "Second log loss step" },
  { href: "/classical/log-bias", label: "A bias term" },
  { href: "/classical/bias-grad", label: "Bias gradient" },
  { href: "/classical/bias-step", label: "One bias step" },
  { href: "/classical/bias-after", label: "Loss after bias" },
  { href: "/classical/joint-step", label: "One joint step" },
  { href: "/classical/joint-after", label: "Loss after joint step" },
  { href: "/classical/joint-again", label: "Second joint step" },
  { href: "/classical/joint-score", label: "Score the second step" },
  { href: "/classical/with-row", label: "Count the cutoff" },
  { href: "/classical/with-step", label: "Step with the cutoff" },
  { href: "/classical/flip-count", label: "Copies that flip" },
  { href: "/classical/flip-step", label: "Step on three copies" },
  { href: "/classical/flip-score", label: "Score three copies" },
  { href: "/classical/still-up", label: "Still raising b" },
  { href: "/classical/flat-row", label: "Cutoff stays flat" },
  { href: "/classical/cut-moves", label: "The cutoff moves" },
];

export function firstClassificationStep(finished: readonly boolean[]): number {
  const index = finished.findIndex((step) => !step);
  return index === -1 ? CLASSIFICATION_PATH_STEPS.length : index;
}

export function classificationContinueHref(finished: readonly boolean[]): string {
  const index = firstClassificationStep(finished);
  if (index >= CLASSIFICATION_PATH_STEPS.length) return "/classical";
  return CLASSIFICATION_PATH_STEPS[index]?.href ?? "/classical/threshold";
}