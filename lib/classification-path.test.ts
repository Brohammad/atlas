import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CLASSIFICATION_PATH_STEPS,
  classificationContinueHref,
  firstClassificationStep,
} from "./classification-path.ts";

describe("classification path", () => {
  it("walks twenty-two classification chapters", () => {
    assert.equal(CLASSIFICATION_PATH_STEPS.length, 22);
    const open = Array.from({ length: 22 }, () => false);
    assert.equal(firstClassificationStep(open), 0);
    assert.equal(classificationContinueHref(open), "/classical/threshold");
    assert.equal(
      classificationContinueHref(Array.from({ length: 20 }, () => true).concat(false, false)),
      "/classical/joint-again",
    );
    assert.equal(
      classificationContinueHref(Array.from({ length: 21 }, () => true).concat(false)),
      "/classical/joint-score",
    );
    assert.equal(classificationContinueHref(Array.from({ length: 22 }, () => true)), "/classical");
  });
});