import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { taughtGrad } from "./log-step.ts";
import { unseenPoints } from "./unseen-threshold.ts";
import {
  WORKED_GRAD_WEIGHT,
  freshUnseenGrad,
  taughtUnseenGrad,
  unseenGradQuestions,
  unseenGradReply,
  parseUnseenGrad,
} from "./unseen-grad.ts";
import { taughtPartial as rowPartial } from "./log-step.ts";

describe("unseen gradient unit", () => {
  it("matches the worked partials and sums at w = 1.10", () => {
    assert.equal(WORKED_GRAD_WEIGHT, 1.1);
    assert.equal(rowPartial(unseenPoints[1]!, WORKED_GRAD_WEIGHT), 0);
    assert.equal(rowPartial(unseenPoints[0]!, WORKED_GRAD_WEIGHT), -0.25);
    assert.equal(taughtUnseenGrad(), -0.4);
    assert.equal(taughtGrad(WORKED_GRAD_WEIGHT), -0.9);
    assert.ok(Math.abs(taughtGrad(WORKED_GRAD_WEIGHT)) > Math.abs(taughtUnseenGrad()));
  });

  it("locks every answer", () => {
    assert.deepEqual(
      unseenGradQuestions.map((question) => question.answer),
      ["0", "-0.25", "-0.4", "train", "factor"],
    );
  });

  it("round-trips progress for facilitator paste", () => {
    const run = freshUnseenGrad();
    run.answers = unseenGradQuestions.map((question) => question.answer);
    run.completedAt = Date.now();
    const parsed = parseUnseenGrad(JSON.stringify(run));
    assert.ok(parsed);
    assert.match(unseenGradReply(parsed!), /cleared it/);
  });
});