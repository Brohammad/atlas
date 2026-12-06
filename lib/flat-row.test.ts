import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  FLAT_B,
  cutoffBeforeFlat,
  cutoffProbability,
  flatRowQuestions,
  flatRowReply,
  freshFlatRow,
  parseFlatRow,
  trainingAtFlat,
  trainingBeforeFlat,
} from "./flat-row.ts";
import { cutoffAt } from "./flip-score.ts";

describe("score the step that does not move the cutoff", () => {
  it("raises training loss and leaves the cutoff loss at 0.31", () => {
    assert.equal(FLAT_B, 1);
    assert.equal(trainingBeforeFlat(), 1.03);
    assert.equal(trainingAtFlat(), 1.04);
    assert.equal(cutoffBeforeFlat(), 0.31);
    assert.equal(cutoffAt(FLAT_B), 0.31);
    assert.equal(cutoffProbability(0.97), 0.73);
    assert.equal(cutoffProbability(FLAT_B), 0.73);
    assert.ok(trainingAtFlat() > trainingBeforeFlat());
  });

  it("locks every answer", () => {
    assert.deepEqual(
      flatRowQuestions.map((question) => question.answer),
      ["1.04", "higher", "0.31", "0.73", "paid"],
    );
  });

  it("round-trips progress for facilitator paste", () => {
    const run = freshFlatRow();
    run.answers = flatRowQuestions.map((question) => question.answer);
    run.completedAt = Date.now();
    const parsed = parseFlatRow(JSON.stringify(run));
    assert.ok(parsed);
    assert.match(flatRowReply(parsed), /cleared it/);
  });
});