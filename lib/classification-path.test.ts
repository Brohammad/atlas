import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CLASSIFICATION_PATH_STEPS,
  classificationContinueHref,
  firstClassificationStep,
} from "./classification-path.ts";

describe("classification path", () => {
  it("walks fifteen classification chapters", () => {
    assert.equal(CLASSIFICATION_PATH_STEPS.length, 15);
    const open = Array.from({ length: 15 }, () => false);
    assert.equal(firstClassificationStep(open), 0);
    assert.equal(classificationContinueHref(open), "/classical/threshold");
    assert.equal(
      classificationContinueHref(Array.from({ length: 14 }, () => true).concat(false)),
      "/classical/log-bias",
    );
    assert.equal(classificationContinueHref(Array.from({ length: 15 }, () => true)), "/classical");
  });
});