import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cutoffAt, sumTrainingAt } from "./flip-score.ts";
import { FLAT_B } from "./flat-row.ts";
import {
  MOVE_B,
  cutMovesQuestions,
  cutMovesReply,
  cutoffAtMove,
  cutoffProbabilityAt,
  freshCutMoves,
  parseCutMoves,
  taughtMoveGrad,
  trainingAtMove,
} from "./cut-moves.ts";

describe("the step that moves the cutoff hundredths", () => {
  it("raises b to 1.03, drops the cutoff loss, and raises training loss", () => {
    assert.equal(FLAT_B, 1);
    assert.equal(taughtMoveGrad(), -0.26);
    assert.equal(MOVE_B, 1.03);
    assert.equal(cutoffProbabilityAt(FLAT_B), 0.73);
    assert.equal(cutoffProbabilityAt(MOVE_B), 0.74);
    assert.equal(cutoffAt(FLAT_B), 0.31);
    assert.equal(cutoffAtMove(), 0.3);
    assert.equal(sumTrainingAt(FLAT_B), 1.04);
    assert.equal(trainingAtMove(), 1.06);
    assert.ok(cutoffAtMove() < cutoffAt(FLAT_B));
    assert.ok(trainingAtMove() > sumTrainingAt(FLAT_B));
  });

  it("locks every answer", () => {
    assert.deepEqual(
      cutMovesQuestions.map((question) => question.answer),
      ["-0.26", "1.03", "0.30", "1.06", "see"],
    );
  });

  it("round-trips progress for facilitator paste", () => {
    const run = freshCutMoves();
    run.answers = cutMovesQuestions.map((question) => question.answer);
    run.completedAt = Date.now();
    const parsed = parseCutMoves(JSON.stringify(run));
    assert.ok(parsed);
    assert.match(cutMovesReply(parsed), /cleared it/);
  });
});