import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  accuracyPercent,
  accuracyQuestions,
  accuracyReply,
  alwaysZeroAccuracy,
  freshAccuracy,
  parseAccuracy,
  servePoints,
} from "./accuracy.ts";
import { trainPoints } from "./threshold.ts";

describe("accuracy vs cost unit", () => {
  it("scores training and the imbalanced serve batch", () => {
    assert.equal(accuracyPercent(3, trainPoints), 100);
    assert.equal(accuracyPercent(2, trainPoints), 75);
    assert.equal(accuracyPercent(3, servePoints), 100);
    assert.equal(alwaysZeroAccuracy(servePoints), 90);
    assert.equal(servePoints.length, 10);
  });

  it("locks every answer", () => {
    assert.deepEqual(
      accuracyQuestions.map((question) => question.answer),
      ["100", "75", "100", "90", "miss-pos"],
    );
    for (const question of accuracyQuestions) {
      assert.equal(question.options.some((option) => option.id === question.answer), true);
    }
  });

  it("round-trips progress for facilitator paste", () => {
    const run = freshAccuracy();
    run.answers = accuracyQuestions.map((question) => question.answer);
    run.completedAt = Date.now();
    const parsed = parseAccuracy(JSON.stringify(run));
    assert.ok(parsed);
    assert.match(accuracyReply(parsed!), /cleared it/);
  });
});