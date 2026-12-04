import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CLASSIFICATION_PATH_STEPS,
  classificationContinueHref,
  firstClassificationStep,
} from "./classification-path.ts";

describe("classification path", () => {
  it("walks twelve classification chapters", () => {
    assert.equal(CLASSIFICATION_PATH_STEPS.length, 12);
    const open = Array.from({ length: 12 }, () => false);
    assert.equal(firstClassificationStep(open), 0);
    assert.equal(classificationContinueHref(open), "/classical/threshold");
    assert.equal(
      classificationContinueHref(Array.from({ length: 11 }, () => true).concat(false)),
      "/classical/unseen-logloss",
    );
    assert.equal(classificationContinueHref(Array.from({ length: 12 }, () => true)), "/classical");
  });
});