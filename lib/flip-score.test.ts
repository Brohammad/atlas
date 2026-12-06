import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  FLIP_B,
  cutoffAt,
  flipScoreQuestions,
  flipScoreReply,
  freshFlipScore,
  parseFlipScore,
  sumTrainingAt,
  trainingBefore,
} from "./flip-score.ts";

describe("score after three cutoff copies", () => {
  it("helps the cutoff row and raises training loss", () => {
    assert.equal(FLIP_B, 0.97);
    assert.equal(trainingBefore(), 1);
    assert.equal(sumTrainingAt(FLIP_B), 1.03);
    assert.equal(cutoffAt(0.94), 0.33);
    assert.equal(cutoffAt(FLIP_B), 0.31);
    assert.ok(sumTrainingAt(FLIP_B) > trainingBefore());
    assert.ok(cutoffAt(FLIP_B) < cutoffAt(0.94));
  });

  it("locks every answer", () => {
    assert.deepEqual(
      flipScoreQuestions.map((question) => question.answer),
      ["1.03", "higher", "0.31", "better", "trade"],
    );
  });

  it("round-trips progress for facilitator paste", () => {
    const run = freshFlipScore();
    run.answers = flipScoreQuestions.map((question) => question.answer);
    run.completedAt = Date.now();
    const parsed = parseFlipScore(JSON.stringify(run));
    assert.ok(parsed);
    assert.match(flipScoreReply(parsed!), /cleared it/);
  });
});