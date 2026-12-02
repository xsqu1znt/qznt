import assert from "node:assert/strict";
import test from "node:test";

import { memoize } from "../dist/index.js";

test("memoize maxSize evicts the least recently used entry", () => {
    const calls = [];
    const double = memoize(
        n => {
            calls.push(n);
            return n * 2;
        },
        { maxSize: 2 }
    );

    double(1);
    double(2);
    double(1); // hit, refreshes 1
    double(3); // evicts 2
    double(1); // still cached
    double(2); // recomputed

    assert.deepEqual(calls, [1, 2, 3, 2]);
});

test("memoize maxSize still evicts rejected promises", async () => {
    let attempts = 0;
    const load = memoize(
        async () => {
            attempts++;
            if (attempts === 1) throw new Error("fail");
            return "ok";
        },
        { maxSize: 1 }
    );

    await assert.rejects(load(), /fail/);
    assert.equal(await load(), "ok");
    assert.equal(await load(), "ok");
    assert.equal(attempts, 2);
});
