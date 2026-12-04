import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  WORKED_W,
  freshLogStep,
  logStepQuestions,
  logStepReply,
  lossDropsAfterStep,
  parseLogStep,
  taughtGrad,
  taughtPartial,
  weightAfterStep,
} from "./log-step.ts";
import { trainPoints } from "./threshold.ts";

describe("log loss gradient step unit", () => {
  it("matches the worked partial, sum, and weight update", () => {
    assert.equal(taughtPartial(trainPoints[2]!, WORKED_W), -0.27);
    assert.equal(taughtGrad(WORKED_W), -1.01);
    assert.equal(weightAfterStep(WORKED_W), 1.1);
    assert.ok(lossDropsAfterStep());
  });

  it("locks every answer", () => {
    assert.deepEqual(
      logStepQuestions.map((question) => question.answer),
      ["-0.27", "-1.01", "1.1", "up", "logit"],
    );
  });

  it("round-trips progress for facilitator paste", () => {
    const run = freshLogStep();
    run.answers = logStepQuestions.map((question) => question.answer);
    run.completedAt = Date.now();
    const parsed = parseLogStep(JSON.stringify(run));
    assert.ok(parsed);
    assert.match(logStepReply(parsed!), /cleared it/);
  });
});