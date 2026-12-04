import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CLASSIFICATION_PATH_STEPS,
  classificationContinueHref,
  firstClassificationStep,
} from "./classification-path.ts";

describe("classification path", () => {
  it("walks nine classification chapters", () => {
    assert.equal(CLASSIFICATION_PATH_STEPS.length, 9);
    const open = Array.from({ length: 9 }, () => false);
    assert.equal(firstClassificationStep(open), 0);
    assert.equal(classificationContinueHref(open), "/classical/threshold");
    assert.equal(classificationContinueHref(Array.from({ length: 8 }, () => true).concat(false)), "/classical/train-logloss");
    assert.equal(classificationContinueHref(Array.from({ length: 9 }, () => true)), "/classical");
  });
});