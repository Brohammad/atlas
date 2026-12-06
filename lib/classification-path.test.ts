import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CLASSIFICATION_PATH_STEPS,
  classificationContinueHref,
  firstClassificationStep,
} from "./classification-path.ts";

describe("classification path", () => {
  it("walks twenty classification chapters", () => {
    assert.equal(CLASSIFICATION_PATH_STEPS.length, 20);
    const open = Array.from({ length: 20 }, () => false);
    assert.equal(firstClassificationStep(open), 0);
    assert.equal(classificationContinueHref(open), "/classical/threshold");
    assert.equal(
      classificationContinueHref(Array.from({ length: 18 }, () => true).concat(false, false)),
      "/classical/joint-step",
    );
    assert.equal(
      classificationContinueHref(Array.from({ length: 19 }, () => true).concat(false)),
      "/classical/joint-after",
    );
    assert.equal(classificationContinueHref(Array.from({ length: 20 }, () => true)), "/classical");
  });
});