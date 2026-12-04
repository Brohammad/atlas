import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CLASSIFICATION_PATH_STEPS,
  classificationContinueHref,
  firstClassificationStep,
} from "./classification-path.ts";

describe("classification path", () => {
  it("walks fourteen classification chapters", () => {
    assert.equal(CLASSIFICATION_PATH_STEPS.length, 14);
    const open = Array.from({ length: 14 }, () => false);
    assert.equal(firstClassificationStep(open), 0);
    assert.equal(classificationContinueHref(open), "/classical/threshold");
    assert.equal(
      classificationContinueHref(Array.from({ length: 13 }, () => true).concat(false)),
      "/classical/log-second",
    );
    assert.equal(classificationContinueHref(Array.from({ length: 14 }, () => true)), "/classical");
  });
});