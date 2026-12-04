import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  freshTrainLogLoss,
  parseTrainLogLoss,
  pointLogLoss,
  sumTrainingLogLoss,
  trainLogLossQuestions,
  trainLogLossReply,
} from "./train-logloss.ts";
import { trainPoints } from "./threshold.ts";

describe("training log loss unit", () => {
  it("sums the four chapter-1 rows at σ(x − 3)", () => {
    assert.equal(pointLogLoss(trainPoints[0]!), 0.13);
    assert.equal(pointLogLoss(trainPoints[1]!), 0.31);
    assert.equal(pointLogLoss(trainPoints[2]!), 0.31);
    assert.equal(pointLogLoss(trainPoints[3]!), 0.13);
    assert.equal(sumTrainingLogLoss(), 0.88);
  });

  it("locks every answer", () => {
    assert.deepEqual(
      trainLogLossQuestions.map((question) => question.answer),
      ["0.13", "0.31", "0.88", "0.31", "p-to-y"],
    );
  });

  it("round-trips progress for facilitator paste", () => {
    const run = freshTrainLogLoss();
    run.answers = trainLogLossQuestions.map((question) => question.answer);
    run.completedAt = Date.now();
    const parsed = parseTrainLogLoss(JSON.stringify(run));
    assert.ok(parsed);
    assert.match(trainLogLossReply(parsed!), /cleared it/);
  });
});