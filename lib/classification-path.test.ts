import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CLASSIFICATION_PATH_STEPS,
  classificationContinueHref,
  firstClassificationStep,
} from "./classification-path.ts";

describe("classification path", () => {
  it("walks twenty-seven classification chapters", () => {
    assert.equal(CLASSIFICATION_PATH_STEPS.length, 27);
    const open = Array.from({ length: 27 }, () => false);
    assert.equal(firstClassificationStep(open), 0);
    assert.equal(classificationContinueHref(open), "/classical/threshold");
    assert.equal(
      classificationContinueHref(Array.from({ length: 23 }, () => true).concat(false, false, false, false)),
      "/classical/with-step",
    );
    assert.equal(
      classificationContinueHref(Array.from({ length: 24 }, () => true).concat(false, false, false)),
      "/classical/flip-count",
    );
    assert.equal(
      classificationContinueHref(Array.from({ length: 25 }, () => true).concat(false, false)),
      "/classical/flip-step",
    );
    assert.equal(
      classificationContinueHref(Array.from({ length: 26 }, () => true).concat(false)),
      "/classical/flip-score",
    );
    assert.equal(classificationContinueHref(Array.from({ length: 27 }, () => true)), "/classical");
  });
});