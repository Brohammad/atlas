import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CLASSIFICATION_PATH_STEPS,
  classificationContinueHref,
  firstClassificationStep,
} from "./classification-path.ts";

describe("classification path", () => {
  it("walks ten classification chapters", () => {
    assert.equal(CLASSIFICATION_PATH_STEPS.length, 10);
    const open = Array.from({ length: 10 }, () => false);
    assert.equal(firstClassificationStep(open), 0);
    assert.equal(classificationContinueHref(open), "/classical/threshold");
    assert.equal(
      classificationContinueHref(Array.from({ length: 9 }, () => true).concat(false)),
      "/classical/log-step",
    );
    assert.equal(classificationContinueHref(Array.from({ length: 10 }, () => true)), "/classical");
  });
});