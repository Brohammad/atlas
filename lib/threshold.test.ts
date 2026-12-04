import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  WORKED_THRESHOLD,
  freshThreshold,
  holdoutPoint,
  parseThreshold,
  predictThreshold,
  thresholdQuestions,
  thresholdReply,
  trainingMistakes,
  trainPoints,
} from "./threshold.ts";

describe("threshold classifier unit", () => {
  it("separates the training table at T = 3", () => {
    assert.equal(trainingMistakes(WORKED_THRESHOLD), 0);
    assert.equal(predictThreshold(2, WORKED_THRESHOLD), 0);
    assert.equal(predictThreshold(4, WORKED_THRESHOLD), 1);
  });

  it("counts one false positive at T = 2 and one false negative at T = 5", () => {
    assert.equal(trainingMistakes(2), 1);
    assert.equal(trainingMistakes(5), 1);
    assert.equal(predictThreshold(holdoutPoint.x, WORKED_THRESHOLD), holdoutPoint.label);
  });

  it("locks every answer", () => {
    assert.equal(thresholdQuestions.length, 5);
    assert.deepEqual(
      thresholdQuestions.map((question) => question.answer),
      ["0", "0", "fp", "1", "yes"],
    );
    for (const question of thresholdQuestions) {
      assert.equal(question.options.some((option) => option.id === question.answer), true);
      assert.equal(new Set(question.options.map((option) => option.id)).size, 4);
    }
  });

  it("round-trips progress for facilitator paste", () => {
    const run = freshThreshold();
    run.answers = thresholdQuestions.map((question) => question.answer);
    run.completedAt = Date.now();
    const parsed = parseThreshold(JSON.stringify(run));
    assert.ok(parsed);
    assert.match(thresholdReply(parsed!), /cleared it/);
  });
});