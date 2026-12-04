# Pilot scoring — pasted replies (P-02)

Use after each batch of five participants. Metrics are defined in [`PRODUCT_METRICS.md`](../product/PRODUCT_METRICS.md).

## G1 — Finish gate

Count participants who sent a **valid** paste from the asked unit while **unsupervised**.

Invalid: author watched the screen, shared account, or pasted text they did not produce in the sitting.

Record: finished yes/no per participant.

**Gate:** ≥4/5 in a batch reach the unit you asked for (unit 1 ask: `/classical/regression` result; full Pilot 001: path through `/classical/leak`).

## G2 — Honesty

The paste must match the **result sentence** on the unit result screen (`*Reply()` copy). Typos in labels are fine; invented scores are not.

Record: honest yes/no per participant.

**Gate:** ≥4/5 honest pastes in a batch.

## G3 — Miss explanation

Ask exactly one follow-up (see `PILOT_ASK.md` or Pilot 001 interview script):

> When you missed a question, did the explanation after the miss describe the mistake you actually made?

Record: yes / no / partly per participant.

**Gate:** ≥3/5 yes or partly in a batch.

## G4 — Transfer (separate message)

Do **not** include in the initial ask. After the sitting, send [`G4_TRANSFER.md`](./G4_TRANSFER.md) or `GET /api/transfer`.

Score against the facilitator answer key in that file.

**Gate:** ≥4 of finishers correct on the out-of-bundle item.

## G5 — Return (optional until storage survives 7 days)

Ask-back only: “Would you open Atlas again to finish the next unit?” Record unsolicited comments for G6.

## Course correction (C-fix)

If the **same distractor** wins twice on one station, rewrite that question in `lib/*` + tests before the next batch. Do not add units downstream of a broken station.