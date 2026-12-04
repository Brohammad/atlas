import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  WORKED_B,
  WORKED_RATE,
  WORKED_W,
  closedLoss,
  closedQuestions,
  closedReply,
  closedStep,
  freshClosed,
  parseClosed,
  closedCleared,
  leastSquaresB,
  leastSquaresBText,
  leastSquaresLossText,
  leastSquaresW,
  leastSquaresWText,
  originLeastSquaresText,
  partialClosedW,
  unseenPoints,
  workedPoints,
} from "./closed.ts";

describe("closed-form unit", () => {
  it("solves the worked table at w = 9/7 and b = 2", () => {
    assert.equal(leastSquaresW(workedPoints), 9 / 7);
    assert.equal(leastSquaresB(workedPoints), 2);
    assert.equal(leastSquaresWText(), "9/7");
    assert.equal(leastSquaresBText(), "2");
  });

  it("puts the worked weights above the least-squares loss", () => {
    assert.equal(closedLoss(WORKED_W, WORKED_B), 2);
    assert.equal(leastSquaresLossText(), "2/7");
    assert.ok(Math.abs(closedLoss(leastSquaresW(), leastSquaresB()) - 2 / 7) < 1e-12);
    assert.ok(closedLoss(leastSquaresW(), leastSquaresB()) < closedLoss(WORKED_W, WORKED_B));
  });

  it("keeps one descent step off the closed form", () => {
    assert.equal(partialClosedW(WORKED_W, WORKED_B), -12);
    assert.equal(WORKED_RATE, 0.05);
    const stepped = closedStep(WORKED_W, partialClosedW(WORKED_W, WORKED_B));
    assert.equal(stepped, 1.6);
    assert.notEqual(stepped, leastSquaresW());
  });

  it("solves the unseen origin line at 13/5, not the one step", () => {
    assert.equal(originLeastSquaresText(unseenPoints), "13/5");
    const stepped = closedStep(0, partialClosedW(0, 0, unseenPoints));
    assert.equal(stepped, 1.3);
    assert.notEqual(stepped, 13 / 5);
  });

  it("locks every answer", () => {
    assert.equal(closedQuestions.length, 5);
    assert.deepEqual(
      closedQuestions.map((question) => question.answer),
      ["9/7", "2", "9/7", "2/7", "13/5"],
    );
    for (const question of closedQuestions) {
      assert.equal(question.options.some((option) => option.id === question.answer), true);
      assert.equal(new Set(question.options.map((option) => option.id)).size, 4);
    }
  });

  it("round-trips storage and clears a perfect run reply", () => {
    const run = freshClosed();
    run.answers = closedQuestions.map((question) => question.answer);
    run.completedAt = Date.now();
    const parsed = parseClosed(JSON.stringify(run));
    assert.ok(parsed);
    assert.equal(closedCleared(parsed!), closedQuestions.length);
    assert.match(closedReply(parsed!), /cleared it/);
  });
});
