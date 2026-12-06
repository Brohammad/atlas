import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { taughtAgainGradB, taughtCutoffPartial } from "./joint-again.ts";
import {
  freshWithRow,
  parseWithRow,
  taughtGradWithCutoff,
  withRowQuestions,
  withRowReply,
} from "./with-row.ts";

describe("count the cutoff row", () => {
  it("adds the negative cutoff partial to the training bias gradient", () => {
    assert.equal(taughtAgainGradB(), 0.51);
    assert.equal(taughtCutoffPartial(), -0.28);
    assert.equal(taughtGradWithCutoff(), 0.23);
    assert.ok(Math.abs(taughtGradWithCutoff()) < Math.abs(taughtAgainGradB()));
  });

  it("locks every answer", () => {
    assert.deepEqual(
      withRowQuestions.map((question) => question.answer),
      ["0.23", "down", "smaller", "in", "no"],
    );
  });

  it("round-trips progress for facilitator paste", () => {
    const run = freshWithRow();
    run.answers = withRowQuestions.map((question) => question.answer);
    run.completedAt = Date.now();
    const parsed = parseWithRow(JSON.stringify(run));
    assert.ok(parsed);
    assert.match(withRowReply(parsed!), /cleared it/);
  });
});