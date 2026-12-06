import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CLASSIFICATION_PATH_STEPS,
  classificationContinueHref,
  firstClassificationStep,
} from "./classification-path.ts";

describe("classification path", () => {
  it("walks twenty-four classification chapters", () => {
    assert.equal(CLASSIFICATION_PATH_STEPS.length, 24);
    const open = Array.from({ length: 24 }, () => false);
    assert.equal(firstClassificationStep(open), 0);
    assert.equal(classificationContinueHref(open), "/classical/threshold");
    assert.equal(
      classificationContinueHref(Array.from({ length: 22 }, () => true).concat(false, false)),
      "/classical/with-row",
    );
    assert.equal(
      classificationContinueHref(Array.from({ length: 23 }, () => true).concat(false)),
      "/classical/with-step",
    );
    assert.equal(classificationContinueHref(Array.from({ length: 24 }, () => true)), "/classical");
  });
});