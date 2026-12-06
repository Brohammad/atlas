import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { sumTrainingLossAtBias } from "./bias-after.ts";
import { taughtRowLossBias } from "./log-bias.ts";
import {
  WORKED_JOINT_B,
  WORKED_JOINT_W,
  cutoffLossJoint,
  freshJointAfter,
  jointAfterQuestions,
  jointAfterReply,
  parseJointAfter,
  trainingLossJoint,
  unseenLossJoint,
} from "./joint-after.ts";

describe("loss after joint step unit", () => {
  it("beats the bias-only training loss and leaves the cutoff unchanged", () => {
    assert.equal(WORKED_JOINT_W, 1.13);
    assert.equal(WORKED_JOINT_B, 0.94);
    assert.equal(trainingLossJoint(), 1);
    assert.equal(sumTrainingLossAtBias(0.94), 1.16);
    assert.ok(trainingLossJoint() < sumTrainingLossAtBias(0.94));
    assert.equal(cutoffLossJoint(), 0.33);
    assert.equal(cutoffLossJoint(), taughtRowLossBias(1, 3, 1, 0.94));
    assert.equal(unseenLossJoint(), 0.94);
  });

  it("locks every answer", () => {
    assert.deepEqual(
      jointAfterQuestions.map((question) => question.answer),
      ["1", "joint", "0.33", "0.94", "cutoff"],
    );
  });

  it("round-trips progress for facilitator paste", () => {
    const run = freshJointAfter();
    run.answers = jointAfterQuestions.map((question) => question.answer);
    run.completedAt = Date.now();
    const parsed = parseJointAfter(JSON.stringify(run));
    assert.ok(parsed);
    assert.match(jointAfterReply(parsed!), /cleared it/);
  });
});