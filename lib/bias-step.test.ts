import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  biasAfterStep,
  biasStepQuestions,
  biasStepReply,
  freshBiasStep,
  parseBiasStep,
  taughtBiasGrad,
} from "./bias-step.ts";

describe("bias step unit", () => {
  it("steps b down from a positive training gradient", () => {
    assert.equal(taughtBiasGrad(), 0.6);
    assert.equal(biasAfterStep(), 0.94);
    assert.ok(biasAfterStep() < 1);
  });

  it("locks every answer", () => {
    assert.deepEqual(
      biasStepQuestions.map((question) => question.answer),
      ["0.6", "0.94", "down", "neg", "size"],
    );
  });

  it("round-trips progress for facilitator paste", () => {
    const run = freshBiasStep();
    run.answers = biasStepQuestions.map((question) => question.answer);
    run.completedAt = Date.now();
    const parsed = parseBiasStep(JSON.stringify(run));
    assert.ok(parsed);
    assert.match(biasStepReply(parsed!), /cleared it/);
  });
});