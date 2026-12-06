import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { taughtCopies } from "./flip-count.ts";
import {
  VISIBLE_COPIES,
  biasAfterCopies,
  flipStepQuestions,
  flipStepReply,
  freshFlipStep,
  parseFlipStep,
} from "./flip-step.ts";

describe("three-copy bias step", () => {
  it("raises b once the gradient is large enough to see", () => {
    assert.equal(VISIBLE_COPIES, 3);
    assert.equal(taughtCopies(3), -0.33);
    assert.equal(biasAfterCopies(3), 0.97);
    assert.equal(biasAfterCopies(2), 0.94);
    assert.ok(biasAfterCopies(3) > biasAfterCopies(2));
  });

  it("locks every answer", () => {
    assert.deepEqual(
      flipStepQuestions.map((question) => question.answer),
      ["-0.33", "0.97", "up", "0.03", "see"],
    );
  });

  it("round-trips progress for facilitator paste", () => {
    const run = freshFlipStep();
    run.answers = flipStepQuestions.map((question) => question.answer);
    run.completedAt = Date.now();
    const parsed = parseFlipStep(JSON.stringify(run));
    assert.ok(parsed);
    assert.match(flipStepReply(parsed!), /cleared it/);
  });
});