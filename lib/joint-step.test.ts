import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { biasAfterStep } from "./bias-step.ts";
import {
  biasAfterJoint,
  freshJointStep,
  jointStepQuestions,
  jointStepReply,
  parseJointStep,
  taughtJointGradB,
  taughtJointGradW,
  weightAfterJoint,
} from "./joint-step.ts";

describe("joint step unit", () => {
  it("raises w and lowers b from gradients taken at the same point", () => {
    assert.equal(taughtJointGradW(), -1.25);
    assert.equal(taughtJointGradB(), 0.6);
    assert.equal(weightAfterJoint(), 1.13);
    assert.equal(biasAfterJoint(), 0.94);
    assert.equal(biasAfterJoint(), biasAfterStep());
  });

  it("locks every answer", () => {
    assert.deepEqual(
      jointStepQuestions.map((question) => question.answer),
      ["-1.25", "1.13", "0.94", "split", "once"],
    );
  });

  it("round-trips progress for facilitator paste", () => {
    const run = freshJointStep();
    run.answers = jointStepQuestions.map((question) => question.answer);
    run.completedAt = Date.now();
    const parsed = parseJointStep(JSON.stringify(run));
    assert.ok(parsed);
    assert.match(jointStepReply(parsed!), /cleared it/);
  });
});