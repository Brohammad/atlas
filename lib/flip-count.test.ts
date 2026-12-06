import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  copiesToFlip,
  flipCountQuestions,
  flipCountReply,
  freshFlipCount,
  parseFlipCount,
  taughtCopies,
} from "./flip-count.ts";

describe("copies needed to flip the bias gradient", () => {
  it("stays positive at one copy and turns negative at two", () => {
    assert.equal(taughtCopies(1), 0.23);
    assert.equal(taughtCopies(2), -0.05);
    assert.equal(copiesToFlip(), 2);
  });

  it("locks every answer", () => {
    assert.deepEqual(
      flipCountQuestions.map((question) => question.answer),
      ["-0.05", "2", "keeps", "twice", "beat"],
    );
  });

  it("round-trips progress for facilitator paste", () => {
    const run = freshFlipCount();
    run.answers = flipCountQuestions.map((question) => question.answer);
    run.completedAt = Date.now();
    const parsed = parseFlipCount(JSON.stringify(run));
    assert.ok(parsed);
    assert.match(flipCountReply(parsed!), /cleared it/);
  });
});