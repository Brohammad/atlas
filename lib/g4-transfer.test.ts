import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { G4_TRANSFER_ANSWER, publicG4TransferItem } from "./g4-transfer.ts";

describe("G4 transfer item", () => {
  it("predicts 6 on the holdout point", () => {
    const w = 2;
    const b = 2;
    const x = 2;
    const y = 7;
    const yHat = w * x + b;
    assert.equal(yHat, 6);
    assert.equal((yHat - y) ** 2, 1);
  });

  it("does not expose the answer in the public payload", () => {
    const item = publicG4TransferItem();
    assert.equal(item.id, "g4-regression-holdout-001");
    assert.equal(item.version, 1);
    assert.equal(item.options.length, 4);
    assert.equal("answer" in item, false);
    assert.match(item.setup ?? "", /bias unit/);
    assert.equal(item.options.some((option) => option.id === G4_TRANSFER_ANSWER), true);
    assert.equal(JSON.stringify(item).includes("sq-1"), true);
    assert.equal(JSON.stringify(item).includes('"answer"'), false);
  });
});