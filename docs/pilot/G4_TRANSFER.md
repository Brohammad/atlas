# G4 transfer — facilitator script (P-03)

Send **after** the participant finishes a regression sitting. Do **not** embed this item in the client bundle or in the facilitated script.

## Delivery

1. **API (local / production):** `GET /api/transfer` returns the prompt and four options **without** the answer key.
2. **Email / form:** Copy the block below. Score the reply against the answer key at the end of this file.

## Item (version 1)

**Setup:** A line uses weight 2 and bias 2. It fits the training table from the bias unit. This point was not in that table.

**Prompt:** For x = 2 and y = 7, what is the squared error (ŷ − y)²?

| Option | Text |
|---|---|
| A | 1 |
| B | 4 |
| C | 9 |
| D | 25 |

Ask the participant to reply with the option text or letter. Record correct if they choose **1**.

## Answer key (facilitators only)

- ŷ = 2 × 2 + 2 = **6**
- Squared error (6 − 7)² = **1**
- Option id `sq-1` — do not publish this id to participants.

## Gate

Per `docs/product/PRODUCT_METRICS.md`: at least 4 of finishers must answer correctly on an item not published inside the sitting. This item satisfies the out-of-bundle requirement.