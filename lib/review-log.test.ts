import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { groupGradientSessions, groupMlSessions, type LabEvent } from "./review-log.ts";

const SESSION = "00000000-0000-4000-8000-000000000001";

function event(name: string, data: LabEvent["data"] = {}, at = "2026-11-22T10:00:00.000Z"): LabEvent {
  return { sessionId: SESSION, name, at, data };
}

describe("review log", () => {
  it("keeps the gradient-descent session summary", () => {
    const sessions = groupGradientSessions([
      event("session_started"),
      event("pre_answer", { correct: true }),
      event("hint"),
      event("lesson_completed", { ms: 120000, post: 4, hints: 1 }, "2026-11-22T10:02:00.000Z"),
    ]);
    assert.equal(sessions.length, 1);
    assert.equal(sessions[0]?.minutes, 2);
    assert.equal(sessions[0]?.pre, 1);
    assert.equal(sessions[0]?.post, 4);
    assert.equal(sessions[0]?.hints, 1);
    assert.equal(sessions[0]?.count, 4);
  });

  it("counts ML answers and records miss indexes", () => {
    const sessions = groupMlSessions([
      event("scale_started"),
      event("scale_answer", { correct: false, index: 1 }),
      event("scale_answer", { correct: true, index: 2 }),
      event("closed_answer", { correct: false, index: 4 }),
      event("regression_code", { correct: true }),
    ]);
    assert.equal(sessions.length, 1);
    assert.deepEqual(
      sessions[0]?.units.map((unit) => unit.prefix),
      ["scale", "closed"],
    );
    const scale = sessions[0]?.units[0];
    assert.equal(scale?.started, true);
    assert.equal(scale?.correct, 1);
    assert.equal(scale?.received, 2);
    assert.deepEqual(scale?.missIndexes, [1]);
    const closed = sessions[0]?.units[1];
    assert.equal(closed?.started, false);
    assert.equal(closed?.received, 1);
    assert.deepEqual(closed?.missIndexes, [4]);
  });
});
