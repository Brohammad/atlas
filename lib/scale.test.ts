import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  SCALE_RATE,
  formatMeasure,
  parseScale,
  partialScale,
  predictScale,
  rawPoints,
  freshScale,
  scaleCleared,
  scaleLoss,
  scaleQuestions,
  scaleReply,
  scaleStep,
  scaledPoints,
} from "./scale.ts";

describe("feature scale unit", () => {
  it("locks the raw partials at the origin", () => {
    assert.equal(partialScale("x1", 0, 0), -30);
    assert.equal(partialScale("x2", 0, 0), -300);
    assert.ok(Math.abs(partialScale("x2", 0, 0)) > Math.abs(partialScale("x1", 0, 0)));
  });

  it("steps w2 to 6 and raises the loss", () => {
    const w1 = scaleStep(0, partialScale("x1", 0, 0));
    const w2 = scaleStep(0, partialScale("x2", 0, 0));
    assert.equal(SCALE_RATE, 0.02);
    assert.equal(w1, 0.6);
    assert.equal(w2, 6);
    assert.equal(scaleLoss(0, 0), 45);
    assert.ok(scaleLoss(w1, w2) > scaleLoss(0, 0));
    assert.equal(formatMeasure(scaleLoss(w1, w2)), "16588.8");
    assert.equal(formatMeasure(predictScale(w1, w2, rawPoints[0]!)), "60.6");
    assert.equal(formatMeasure(predictScale(w1, w2, rawPoints[1]!)), "121.2");
  });

  it("matches the partials after dividing x2 by 10 and lowers the loss", () => {
    const points = scaledPoints();
    assert.deepEqual(points, [
      { x1: 1, x2: 1, y: 3 },
      { x1: 2, x2: 2, y: 6 },
    ]);
    assert.equal(partialScale("x1", 0, 0, points), -30);
    assert.equal(partialScale("x2", 0, 0, points), -30);
    const w1 = scaleStep(0, partialScale("x1", 0, 0, points));
    const w2 = scaleStep(0, partialScale("x2", 0, 0, points));
    assert.equal(w1, 0.6);
    assert.equal(w2, 0.6);
    assert.equal(formatMeasure(scaleLoss(w1, w2, points)), "16.2");
    assert.ok(scaleLoss(w1, w2, points) < scaleLoss(0, 0));
  });

  it("fits the raw table at w1 = 1 and w2 = 0.2", () => {
    assert.equal(scaleLoss(1, 0.2), 0);
  });

  it("locks every answer", () => {
    assert.equal(scaleQuestions.length, 5);
    assert.deepEqual(
      scaleQuestions.map((question) => question.answer),
      ["w2", "6", "rose", "x2", "both"],
    );
    for (const question of scaleQuestions) {
      assert.equal(question.options.some((option) => option.id === question.answer), true);
      assert.equal(new Set(question.options.map((option) => option.id)).size, 4);
    }
  });

  it("round-trips session storage and names misses in the reply", () => {
    const run = freshScale();
    run.answers = ["wrong", ...scaleQuestions.slice(1).map((question) => question.answer)];
    run.completedAt = Date.now();
    const raw = JSON.stringify(run);
    const parsed = parseScale(raw);
    assert.ok(parsed);
    assert.equal(scaleCleared(parsed!), 4);
    assert.match(scaleReply(parsed!), /got these wrong/);
    assert.equal(parseScale(null), null);
    assert.equal(parseScale("{"), null);
  });
});
