import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CLASSIFICATION_PATH_STEPS,
  classificationContinueHref,
  firstClassificationStep,
} from "./classification-path.ts";

describe("classification path", () => {
  it("walks five classification chapters", () => {
    assert.equal(CLASSIFICATION_PATH_STEPS.length, 5);
    assert.equal(firstClassificationStep([false, false, false, false, false]), 0);
    assert.equal(classificationContinueHref([false, false, false, false, false]), "/classical/threshold");
    assert.equal(classificationContinueHref([true, false, false, false, false]), "/classical/confusion");
    assert.equal(classificationContinueHref([true, true, false, false, false]), "/classical/accuracy");
    assert.equal(classificationContinueHref([true, true, true, false, false]), "/classical/precision");
    assert.equal(classificationContinueHref([true, true, true, true, false]), "/classical/unseen");
    assert.equal(classificationContinueHref([true, true, true, true, true]), "/classical");
  });
});