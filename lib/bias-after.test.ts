import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { taughtRowLossBias } from "./log-bias.ts";
import {
  WORKED_BIAS_AFTER,
  biasAfterQuestions,
  biasAfterReply,
  freshBiasAfter,
  parseBiasAfter,
  sumTrainingLossAtBias,
  trainingBiasDrop,
} from "./bias-after.ts";

describe("loss after bias step unit", () => {
  it("lowers training loss and raises the cutoff row", () => {
    assert.equal(sumTrainingLossAtBias(1), 1.18);
    assert.equal(WORKED_BIAS_AFTER, 0.94);
    assert.equal(sumTrainingLossAtBias(WORKED_BIAS_AFTER), 1.16);
    assert.equal(trainingBiasDrop(), 0.02);
    assert.equal(taughtRowLossBias(1, 3, 1, WORKED_BIAS_AFTER), 0.33);
    assert.ok(taughtRowLossBias(1, 3, 1, 0.94) > taughtRowLossBias(1, 3, 1, 1));
  });

  it("locks every answer", () => {
    assert.deepEqual(
      biasAfterQuestions.map((question) => question.answer),
      ["1.18", "1.16", "0.02", "0.33", "down"],
    );
  });

  it("round-trips progress for facilitator paste", () => {
    const run = freshBiasAfter();
    run.answers = biasAfterQuestions.map((question) => question.answer);
    run.completedAt = Date.now();
    const parsed = parseBiasAfter(JSON.stringify(run));
    assert.ok(parsed);
    assert.match(biasAfterReply(parsed!), /cleared it/);
  });
});