import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  WORKED_WEIGHT_AFTER,
  freshLogAfter,
  logAfterQuestions,
  logAfterReply,
  parseLogAfter,
  pointLogLossAfterStep,
  sumTrainingLogLossAfterStep,
  taughtProbabilityAfterStep,
  trainingLossDrop,
} from "./log-after.ts";
import { sumTrainingLogLoss } from "./train-logloss.ts";
import { trainPoints } from "./threshold.ts";

describe("log loss after one step unit", () => {
  it("matches the worked probabilities, sum, and drop", () => {
    assert.equal(WORKED_WEIGHT_AFTER, 1.1);
    assert.equal(taughtProbabilityAfterStep(4), 0.75);
    assert.equal(pointLogLossAfterStep(trainPoints[1]!), 0.29);
    assert.equal(sumTrainingLogLossAfterStep(), 0.78);
    assert.equal(sumTrainingLogLoss(), 0.88);
    assert.equal(trainingLossDrop(), 0.1);
    assert.ok(sumTrainingLogLossAfterStep() < sumTrainingLogLoss());
  });

  it("locks every answer", () => {
    assert.deepEqual(
      logAfterQuestions.map((question) => question.answer),
      ["0.75", "0.29", "0.78", "0.1", "p-toward-y"],
    );
  });

  it("round-trips progress for facilitator paste", () => {
    const run = freshLogAfter();
    run.answers = logAfterQuestions.map((question) => question.answer);
    run.completedAt = Date.now();
    const parsed = parseLogAfter(JSON.stringify(run));
    assert.ok(parsed);
    assert.match(logAfterReply(parsed!), /cleared it/);
  });
});