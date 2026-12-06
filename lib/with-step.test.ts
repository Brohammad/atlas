import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  biasLeftOut,
  biasWithCutoff,
  cutoffLossAtBias,
  freshWithStep,
  parseWithStep,
  sumTrainingAtBias,
  withStepQuestions,
  withStepReply,
} from "./with-step.ts";

describe("step with the cutoff row in the gradient", () => {
  it("takes a shorter step and keeps the cutoff loss", () => {
    assert.equal(biasWithCutoff(), 0.92);
    assert.equal(biasLeftOut(), 0.89);
    assert.ok(biasWithCutoff() > biasLeftOut());
    assert.equal(cutoffLossAtBias(0.92), 0.33);
    assert.equal(cutoffLossAtBias(0.89), 0.34);
    assert.equal(sumTrainingAtBias(0.92), 1);
    assert.equal(sumTrainingAtBias(0.89), 0.97);
  });

  it("locks every answer", () => {
    assert.deepEqual(
      withStepQuestions.map((question) => question.answer),
      ["0.92", "higher", "0.33", "more", "counted"],
    );
  });

  it("round-trips progress for facilitator paste", () => {
    const run = freshWithStep();
    run.answers = withStepQuestions.map((question) => question.answer);
    run.completedAt = Date.now();
    const parsed = parseWithStep(JSON.stringify(run));
    assert.ok(parsed);
    assert.match(withStepReply(parsed!), /cleared it/);
  });
});