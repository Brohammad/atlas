import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  debugQuestions,
  postQuestions,
  preQuestions,
  predictQuestions,
  understandQuestion,
} from "./lesson.ts";

const all = [
  ...preQuestions,
  ...postQuestions,
  understandQuestion,
  ...predictQuestions,
  ...debugQuestions,
];

describe("gradient descent lesson bank", () => {
  it("locks the published answers", () => {
    assert.deepEqual(
      all.map((question) => question.answer),
      [
        "opposite",
        "rate",
        "smaller",
        "subtract",
        "curvature",
        "sign",
        "slope",
        "2.4",
        "0",
        "16",
        "rate",
        "sign",
      ],
    );
    for (const question of all) {
      assert.equal(question.options.some((option) => option.id === question.answer), true);
      assert.equal(new Set(question.options.map((option) => option.id)).size, question.options.length);
    }
  });
});