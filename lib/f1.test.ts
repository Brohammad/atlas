import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  f1Questions,
  f1Reply,
  f1Score,
  f1TrainingText,
  freshF1,
  parseF1,
} from "./f1.ts";
import { countsAt } from "./precision.ts";

describe("F1 unit", () => {
  it("scores training thresholds taught in chapter 4", () => {
    assert.equal(f1TrainingText(2), "4/5");
    assert.equal(f1TrainingText(3), "1");
    assert.equal(f1TrainingText(5), "2/3");
    assert.ok(f1Score(countsAt(3)) === 1);
    assert.ok(Math.abs(f1Score(countsAt(2)) - 4 / 5) < 1e-9);
  });

  it("locks every answer", () => {
    assert.deepEqual(
      f1Questions.map((question) => question.answer),
      ["4/5", "2/3", "3", "0", "weak"],
    );
  });

  it("round-trips progress for facilitator paste", () => {
    const run = freshF1();
    run.answers = f1Questions.map((question) => question.answer);
    run.completedAt = Date.now();
    const parsed = parseF1(JSON.stringify(run));
    assert.ok(parsed);
    assert.match(f1Reply(parsed!), /cleared it/);
  });
});