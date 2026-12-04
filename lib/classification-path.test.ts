import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CLASSIFICATION_PATH_STEPS,
  classificationContinueHref,
  firstClassificationStep,
} from "./classification-path.ts";

describe("classification path", () => {
  it("starts at the threshold unit", () => {
    assert.deepEqual(CLASSIFICATION_PATH_STEPS, [{ href: "/classical/threshold", label: "A threshold" }]);
    assert.equal(firstClassificationStep([false]), 0);
    assert.equal(classificationContinueHref([false]), "/classical/threshold");
    assert.equal(classificationContinueHref([true]), "/classical");
  });
});