import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  confusionCounts,
  confusionQuestions,
  confusionReply,
  freshConfusion,
  holdoutConfusion,
  parseConfusion,
} from "./confusion.ts";

describe("confusion matrix unit", () => {
  it("fills the 2×2 table at T = 3 on training", () => {
    assert.deepEqual(confusionCounts(3), { tp: 2, fp: 0, fn: 0, tn: 2 });
  });

  it("matches chapter 1 mistakes at shifted thresholds", () => {
    assert.equal(confusionCounts(2).fp, 1);
    assert.equal(confusionCounts(5).fn, 1);
    assert.equal(holdoutConfusion(3), "tp");
  });

  it("locks every answer", () => {
    assert.deepEqual(
      confusionQuestions.map((question) => question.answer),
      ["2", "2", "1", "1", "tp"],
    );
    for (const question of confusionQuestions) {
      assert.equal(question.options.some((option) => option.id === question.answer), true);
      assert.equal(new Set(question.options.map((option) => option.id)).size, 4);
    }
  });

  it("round-trips progress for facilitator paste", () => {
    const run = freshConfusion();
    run.answers = confusionQuestions.map((question) => question.answer);
    run.completedAt = Date.now();
    const parsed = parseConfusion(JSON.stringify(run));
    assert.ok(parsed);
    assert.match(confusionReply(parsed!), /cleared it/);
  });
});