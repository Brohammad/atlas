import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  freshUnseen,
  mistakes,
  parseUnseen,
  unseenQuestions,
  unseenReply,
} from "./unseen-threshold.ts";

describe("unseen threshold unit", () => {
  it("compares thresholds on the unseen table", () => {
    assert.equal(mistakes(3), 0);
    assert.equal(mistakes(4), 1);
    assert.equal(mistakes(2), 1);
    assert.ok(mistakes(5) >= 1);
  });

  it("locks every answer", () => {
    assert.deepEqual(
      unseenQuestions.map((question) => question.answer),
      ["0", "1", "3", "fp", "1"],
    );
  });

  it("round-trips progress for facilitator paste", () => {
    const run = freshUnseen();
    run.answers = unseenQuestions.map((question) => question.answer);
    run.completedAt = Date.now();
    const parsed = parseUnseen(JSON.stringify(run));
    assert.ok(parsed);
    assert.match(unseenReply(parsed!), /cleared it/);
  });
});