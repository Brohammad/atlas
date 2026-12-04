import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  freshLogLoss,
  logLossQuestions,
  logLossReply,
  pAtNegative,
  pAtPositive,
  parseLogLoss,
  taughtLogLoss,
} from "./log-loss.ts";

describe("log loss unit", () => {
  it("scores the taught one-point losses", () => {
    assert.equal(taughtLogLoss(1, pAtPositive), 0.31);
    assert.equal(taughtLogLoss(1, pAtNegative), 1.31);
    assert.equal(taughtLogLoss(0, pAtPositive), 1.31);
    assert.equal(taughtLogLoss(0, pAtNegative), 0.31);
  });

  it("locks every answer", () => {
    assert.deepEqual(
      logLossQuestions.map((question) => question.answer),
      ["0.31", "1.31", "1.31", "neglogp", "confident-wrong"],
    );
  });

  it("round-trips progress for facilitator paste", () => {
    const run = freshLogLoss();
    run.answers = logLossQuestions.map((question) => question.answer);
    run.completedAt = Date.now();
    const parsed = parseLogLoss(JSON.stringify(run));
    assert.ok(parsed);
    assert.match(logLossReply(parsed!), /cleared it/);
  });
});