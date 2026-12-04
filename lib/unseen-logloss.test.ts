import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { sumTrainingLogLossAfterStep } from "./log-after.ts";
import { unseenPoints } from "./unseen-threshold.ts";
import {
  freshUnseenLogLoss,
  pointLogLossUnseen,
  sumUnseenLogLoss,
  taughtProbabilityUnseen,
  unseenLogLossQuestions,
  unseenLogLossReply,
  unseenLossAboveTraining,
  parseUnseenLogLoss,
} from "./unseen-logloss.ts";

describe("unseen log loss unit", () => {
  it("matches the worked probabilities and sums at w = 1.10", () => {
    const mid = unseenPoints[1]!;
    assert.equal(taughtProbabilityUnseen(3), 0.5);
    assert.equal(pointLogLossUnseen(mid), 0.69);
    assert.equal(sumUnseenLogLoss(), 1.03);
    assert.equal(sumTrainingLogLossAfterStep(), 0.78);
    assert.ok(unseenLossAboveTraining());
  });

  it("locks every answer", () => {
    assert.deepEqual(
      unseenLogLossQuestions.map((question) => question.answer),
      ["0.5", "0.69", "1.03", "unseen", "mid"],
    );
  });

  it("round-trips progress for facilitator paste", () => {
    const run = freshUnseenLogLoss();
    run.answers = unseenLogLossQuestions.map((question) => question.answer);
    run.completedAt = Date.now();
    const parsed = parseUnseenLogLoss(JSON.stringify(run));
    assert.ok(parsed);
    assert.match(unseenLogLossReply(parsed!), /cleared it/);
  });
});