import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  countsAt,
  precision,
  precisionQuestions,
  precisionReply,
  recall,
  freshPrecision,
  parsePrecision,
} from "./precision.ts";

describe("precision and recall unit", () => {
  it("matches chapter 2 counts at T = 2 and T = 5", () => {
    const c2 = countsAt(2);
    assert.equal(c2.tp, 2);
    assert.equal(c2.fp, 1);
    assert.equal(precision(c2), 2 / 3);
    assert.equal(recall(c2), 1);
    const c5 = countsAt(5);
    assert.equal(recall(c5), 0.5);
    assert.equal(precision(c5), 1);
  });

  it("locks every answer", () => {
    assert.deepEqual(
      precisionQuestions.map((question) => question.answer),
      ["2/3", "1", "1/2", "1", "2"],
    );
  });

  it("round-trips progress for facilitator paste", () => {
    const run = freshPrecision();
    run.answers = precisionQuestions.map((question) => question.answer);
    run.completedAt = Date.now();
    const parsed = parsePrecision(JSON.stringify(run));
    assert.ok(parsed);
    assert.match(precisionReply(parsed!), /cleared it/);
  });
});