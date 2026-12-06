import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CLASSIFICATION_PATH_STEPS,
  classificationContinueHref,
  firstClassificationStep,
} from "./classification-path.ts";

describe("classification path", () => {
  it("walks eighteen classification chapters", () => {
    assert.equal(CLASSIFICATION_PATH_STEPS.length, 18);
    const open = Array.from({ length: 18 }, () => false);
    assert.equal(firstClassificationStep(open), 0);
    assert.equal(classificationContinueHref(open), "/classical/threshold");
    assert.equal(
      classificationContinueHref(Array.from({ length: 15 }, () => true).concat(false, false, false)),
      "/classical/bias-grad",
    );
    assert.equal(
      classificationContinueHref(Array.from({ length: 17 }, () => true).concat(false)),
      "/classical/bias-after",
    );
    assert.equal(classificationContinueHref(Array.from({ length: 18 }, () => true)), "/classical");
  });
});