import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CLASSIFICATION_PATH_STEPS,
  classificationContinueHref,
  firstClassificationStep,
} from "./classification-path.ts";

describe("classification path", () => {
  it("walks eight classification chapters", () => {
    assert.equal(CLASSIFICATION_PATH_STEPS.length, 8);
    const open = [false, false, false, false, false, false, false, false] as const;
    assert.equal(firstClassificationStep([...open]), 0);
    assert.equal(classificationContinueHref([...open]), "/classical/threshold");
    assert.equal(classificationContinueHref([true, true, true, true, true, true, true, false]), "/classical/log-loss");
    assert.equal(classificationContinueHref(Array.from({ length: 8 }, () => true)), "/classical");
  });
});