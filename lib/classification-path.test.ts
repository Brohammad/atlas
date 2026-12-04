import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CLASSIFICATION_PATH_STEPS,
  classificationContinueHref,
  firstClassificationStep,
} from "./classification-path.ts";

describe("classification path", () => {
  it("walks thirteen classification chapters", () => {
    assert.equal(CLASSIFICATION_PATH_STEPS.length, 13);
    const open = Array.from({ length: 13 }, () => false);
    assert.equal(firstClassificationStep(open), 0);
    assert.equal(classificationContinueHref(open), "/classical/threshold");
    assert.equal(
      classificationContinueHref(Array.from({ length: 12 }, () => true).concat(false)),
      "/classical/unseen-grad",
    );
    assert.equal(classificationContinueHref(Array.from({ length: 13 }, () => true)), "/classical");
  });
});