import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CLASSIFICATION_PATH_STEPS,
  classificationContinueHref,
  firstClassificationStep,
} from "./classification-path.ts";

describe("classification path", () => {
  it("walks threshold then confusion", () => {
    assert.equal(CLASSIFICATION_PATH_STEPS.length, 2);
    assert.equal(firstClassificationStep([false, false]), 0);
    assert.equal(classificationContinueHref([false, false]), "/classical/threshold");
    assert.equal(classificationContinueHref([true, false]), "/classical/confusion");
    assert.equal(classificationContinueHref([true, true]), "/classical");
  });
});