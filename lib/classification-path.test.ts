import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CLASSIFICATION_PATH_STEPS,
  classificationContinueHref,
  firstClassificationStep,
} from "./classification-path.ts";

describe("classification path", () => {
  it("walks eleven classification chapters", () => {
    assert.equal(CLASSIFICATION_PATH_STEPS.length, 11);
    const open = Array.from({ length: 11 }, () => false);
    assert.equal(firstClassificationStep(open), 0);
    assert.equal(classificationContinueHref(open), "/classical/threshold");
    assert.equal(
      classificationContinueHref(Array.from({ length: 10 }, () => true).concat(false)),
      "/classical/log-after",
    );
    assert.equal(classificationContinueHref(Array.from({ length: 11 }, () => true)), "/classical");
  });
});