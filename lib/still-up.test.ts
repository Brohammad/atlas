import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { FLIP_B } from "./flip-score.ts";
import {
  STILL_B,
  biasAfterThree,
  freshStillUp,
  parseStillUp,
  stillUpQuestions,
  stillUpReply,
  taughtThreeAt,
} from "./still-up.ts";

describe("second three-copy step", () => {
  it("stays negative and raises b from 0.97 to 1.00", () => {
    assert.equal(STILL_B, FLIP_B);
    assert.equal(STILL_B, 0.97);
    assert.equal(taughtThreeAt(STILL_B), -0.3);
    assert.equal(biasAfterThree(STILL_B), 1);
    assert.ok(biasAfterThree(STILL_B) > STILL_B);
  });

  it("locks every answer", () => {
    assert.deepEqual(
      stillUpQuestions.map((question) => question.answer),
      ["-0.30", "up", "1.00", "0.03", "left"],
    );
  });

  it("round-trips progress for facilitator paste", () => {
    const run = freshStillUp();
    run.answers = stillUpQuestions.map((question) => question.answer);
    run.completedAt = Date.now();
    const parsed = parseStillUp(JSON.stringify(run));
    assert.ok(parsed);
    assert.match(stillUpReply(parsed), /cleared it/);
  });
});