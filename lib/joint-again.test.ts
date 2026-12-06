import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  biasAfterAgain,
  freshJointAgain,
  jointAgainQuestions,
  jointAgainReply,
  parseJointAgain,
  taughtAgainGradB,
  taughtAgainGradW,
  taughtCutoffPartial,
  weightAfterAgain,
} from "./joint-again.ts";

describe("second joint step unit", () => {
  it("recomputes both gradients and still lowers b", () => {
    assert.equal(taughtAgainGradB(), 0.51);
    assert.equal(taughtAgainGradW(), -1.06);
    assert.equal(biasAfterAgain(), 0.89);
    assert.equal(weightAfterAgain(), 1.24);
    assert.equal(taughtCutoffPartial(), -0.28);
    assert.ok(biasAfterAgain() < 0.94);
  });

  it("locks every answer", () => {
    assert.deepEqual(
      jointAgainQuestions.map((question) => question.answer),
      ["0.51", "0.89", "1.24", "down", "table"],
    );
  });

  it("round-trips progress for facilitator paste", () => {
    const run = freshJointAgain();
    run.answers = jointAgainQuestions.map((question) => question.answer);
    run.completedAt = Date.now();
    const parsed = parseJointAgain(JSON.stringify(run));
    assert.ok(parsed);
    assert.match(jointAgainReply(parsed!), /cleared it/);
  });
});