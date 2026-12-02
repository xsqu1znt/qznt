import assert from "node:assert/strict";
import test from "node:test";

import { sum } from "../dist/index.js";

test("sum adds numbers, including negatives", () => {
    assert.equal(sum([1, -2, 3]), 2);
    assert.equal(sum([]), 0);
});

test("sum passes each item and index to the selector", () => {
    const seen = [];
    const total = sum([{ w: 2 }, { w: 5 }], (item, index) => {
        seen.push(index);
        return item.w;
    });
    assert.equal(total, 7);
    assert.deepEqual(seen, [0, 1]);
});

test("sum propagates NaN instead of treating it as 0", () => {
    assert.ok(Number.isNaN(sum([1, NaN, 2])));
});
