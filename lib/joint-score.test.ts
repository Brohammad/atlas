import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { trainingLossJoint } from "./joint-after.ts";
import { taughtRowLossBias } from "./log-bias.ts";
import {
  SCORED_B,
  SCORED_W,
  cutoffLossAgain,
  freshJointScore,
  jointScoreQuestions,
  jointScoreReply,
  parseJointScore,
  trainingDropAgain,
  trainingLossAgain,
} from "./joint-score.ts";

describe("score after the second joint step", () => {
  it("lowers training loss and raises the cutoff row again", () => {
    assert.equal(SCORED_W, 1.24);
    assert.equal(SCORED_B, 0.89);
    assert.equal(trainingLossJoint(), 1);
    assert.equal(trainingLossAgain(), 0.87);
    assert.equal(trainingDropAgain(), 0.13);
    assert.equal(cutoffLossAgain(), 0.34);
    assert.ok(cutoffLossAgain() > taughtRowLossBias(1, 3, 1.13, 0.94));
  });

  it("locks every answer", () => {
    assert.deepEqual(
      jointScoreQuestions.map((question) => question.answer),
      ["0.87", "0.13", "0.34", "worse", "b"],
    );
  });

  it("round-trips progress for facilitator paste", () => {
    const run = freshJointScore();
    run.answers = jointScoreQuestions.map((question) => question.answer);
    run.completedAt = Date.now();
    const parsed = parseJointScore(JSON.stringify(run));
    assert.ok(parsed);
    assert.match(jointScoreReply(parsed!), /cleared it/);
  });
});