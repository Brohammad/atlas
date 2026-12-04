import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { sumTrainingLogLossAfterStep } from "./log-after.ts";
import { taughtGrad } from "./log-step.ts";
import {
  WORKED_WEIGHT_START,
  WORKED_WEIGHT_TWO,
  freshLogSecond,
  logSecondQuestions,
  logSecondReply,
  parseLogSecond,
  sumTrainingAfterSecondStep,
  trainingDropAfterSecondStep,
  unseenCutoffLossAt,
} from "./log-second.ts";

describe("second log loss step unit", () => {
  it("matches the worked gradient, weight, sums, and stuck cutoff", () => {
    assert.equal(WORKED_WEIGHT_START, 1.1);
    assert.equal(taughtGrad(WORKED_WEIGHT_START), -0.9);
    assert.equal(WORKED_WEIGHT_TWO, 1.19);
    assert.equal(sumTrainingLogLossAfterStep(), 0.78);
    assert.equal(sumTrainingAfterSecondStep(), 0.71);
    assert.equal(trainingDropAfterSecondStep(), 0.07);
    assert.equal(unseenCutoffLossAt(WORKED_WEIGHT_TWO), 0.69);
    assert.ok(sumTrainingAfterSecondStep() < sumTrainingLogLossAfterStep());
  });

  it("locks every answer", () => {
    assert.deepEqual(
      logSecondQuestions.map((question) => question.answer),
      ["-0.9", "1.19", "0.71", "0.07", "0.69"],
    );
  });

  it("round-trips progress for facilitator paste", () => {
    const run = freshLogSecond();
    run.answers = logSecondQuestions.map((question) => question.answer);
    run.completedAt = Date.now();
    const parsed = parseLogSecond(JSON.stringify(run));
    assert.ok(parsed);
    assert.match(logSecondReply(parsed!), /cleared it/);
  });
});