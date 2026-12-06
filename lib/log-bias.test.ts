import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  freshLogBias,
  halfProbabilityX,
  logBiasQuestions,
  logBiasReply,
  parseLogBias,
  taughtProbabilityBias,
  taughtRowLossBias,
} from "./log-bias.ts";

describe("log bias unit", () => {
  it("moves the cutoff row and slides where p is 0.5", () => {
    assert.equal(taughtProbabilityBias(3), 0.73);
    assert.equal(taughtRowLossBias(1, 3), 0.31);
    assert.equal(halfProbabilityX(), 2);
    assert.equal(taughtProbabilityBias(2), 0.5);
    assert.equal(taughtRowLossBias(0, 2), 0.69);
    assert.equal(taughtProbabilityBias(3, 1, 0), 0.5);
  });

  it("locks every answer", () => {
    assert.deepEqual(
      logBiasQuestions.map((question) => question.answer),
      ["0.73", "0.31", "2", "0.69", "shift"],
    );
  });

  it("round-trips progress for facilitator paste", () => {
    const run = freshLogBias();
    run.answers = logBiasQuestions.map((question) => question.answer);
    run.completedAt = Date.now();
    const parsed = parseLogBias(JSON.stringify(run));
    assert.ok(parsed);
    assert.match(logBiasReply(parsed!), /cleared it/);
  });
});