/**
 * G4 transfer item — not imported by any client component.
 * Facilitators fetch `GET /api/transfer` or use `docs/pilot/G4_TRANSFER.md`.
 */

export type TransferOption = { id: string; text: string };

export type TransferItemPublic = {
  id: string;
  version: number;
  prompt: string;
  setup?: string;
  options: TransferOption[];
};

/** Scoring key for facilitators and tests only. Never returned from the API. */
export const G4_TRANSFER_ANSWER = "sq-1";

const G4_TRANSFER_ITEM: TransferItemPublic & { answer: string } = {
  id: "g4-regression-holdout-001",
  version: 1,
  setup:
    "A line uses weight 2 and bias 2. It fits the training table you saw in the bias unit. This point was not in that table.",
  prompt: "For x = 2 and y = 7, what is the squared error (ŷ − y)²?",
  answer: G4_TRANSFER_ANSWER,
  options: [
    { id: "sq-1", text: "1" },
    { id: "sq-4", text: "4" },
    { id: "sq-9", text: "9" },
    { id: "sq-25", text: "25" },
  ],
};

export function publicG4TransferItem(): TransferItemPublic {
  const { answer: _answer, ...rest } = G4_TRANSFER_ITEM;
  return rest;
}