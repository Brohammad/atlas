import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  freshSigmoid,
  parseSigmoid,
  probabilityPositive,
  sigmoid,
  sigmoidQuestions,
  sigmoidReply,
  taughtProbability,
} from "./sigmoid.ts";

describe("sigmoid unit", () => {
  it("matches the taught table on the chapter 1 cutoff", () => {
    assert.equal(sigmoid(0), 0.5);
    assert.equal(taughtProbability(3), 0.5);
    assert.equal(taughtProbability(4), 0.73);
    assert.equal(taughtProbability(2), 0.27);
    assert.equal(taughtProbability(5), 0.88);
    assert.ok(probabilityPositive(5) > probabilityPositive(4));
  });

  it("locks every answer", () => {
    assert.deepEqual(
      sigmoidQuestions.map((question) => question.answer),
      ["0.5", "0.73", "0.27", "both0", "grade"],
    );
  });

  it("round-trips progress for facilitator paste", () => {
    const run = freshSigmoid();
    run.answers = sigmoidQuestions.map((question) => question.answer);
    run.completedAt = Date.now();
    const parsed = parseSigmoid(JSON.stringify(run));
    assert.ok(parsed);
    assert.match(sigmoidReply(parsed!), /cleared it/);
  });
});