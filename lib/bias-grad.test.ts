import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  biasGradQuestions,
  biasGradReply,
  freshBiasGrad,
  parseBiasGrad,
  taughtPartialB,
} from "./bias-grad.ts";

describe("bias gradient unit", () => {
  it("is nonzero at the cutoff and positive on (2, 0)", () => {
    assert.equal(taughtPartialB({ x: 3, label: 1 }), -0.27);
    assert.equal(taughtPartialB({ x: 2, label: 0 }), 0.5);
  });

  it("locks every answer", () => {
    assert.deepEqual(
      biasGradQuestions.map((question) => question.answer),
      ["-0.27", "0.5", "down", "plain", "bias"],
    );
  });

  it("round-trips progress for facilitator paste", () => {
    const run = freshBiasGrad();
    run.answers = biasGradQuestions.map((question) => question.answer);
    run.completedAt = Date.now();
    const parsed = parseBiasGrad(JSON.stringify(run));
    assert.ok(parsed);
    assert.match(biasGradReply(parsed!), /cleared it/);
  });
});