import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CLASSIFICATION_PATH_STEPS,
  classificationContinueHref,
  firstClassificationStep,
} from "./classification-path.ts";

describe("classification path", () => {
  it("walks thirty classification chapters", () => {
    assert.equal(CLASSIFICATION_PATH_STEPS.length, 30);
    const open = Array.from({ length: 30 }, () => false);
    assert.equal(firstClassificationStep(open), 0);
    assert.equal(classificationContinueHref(open), "/classical/threshold");
    assert.equal(
      classificationContinueHref(Array.from({ length: 26 }, () => true).concat(false, false, false, false)),
      "/classical/flip-score",
    );
    assert.equal(
      classificationContinueHref(Array.from({ length: 27 }, () => true).concat(false, false, false)),
      "/classical/still-up",
    );
    assert.equal(
      classificationContinueHref(Array.from({ length: 28 }, () => true).concat(false, false)),
      "/classical/flat-row",
    );
    assert.equal(
      classificationContinueHref(Array.from({ length: 29 }, () => true).concat(false)),
      "/classical/cut-moves",
    );
    assert.equal(classificationContinueHref(Array.from({ length: 30 }, () => true)), "/classical");
  });
});