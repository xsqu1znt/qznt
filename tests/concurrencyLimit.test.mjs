import assert from "node:assert/strict";
import test from "node:test";

import { concurrencyLimit } from "../dist/index.js";

const deferred = () => {
    let resolve;
    let reject;
    const promise = new Promise((res, rej) => {
        resolve = res;
        reject = rej;
    });
    return { promise, resolve, reject };
};

test("concurrencyLimit rejects invalid limits", () => {
    for (const value of [0, -1, 1.5, NaN, Infinity]) {
        assert.throws(() => concurrencyLimit(value), RangeError);
    }
});

test("concurrencyLimit never runs more than the limit and keeps call order", async () => {
    const limit = concurrencyLimit(2);
    const gates = [deferred(), deferred(), deferred(), deferred()];
    const started = [];

    const runs = gates.map((gate, i) =>
        limit.run(async () => {
            started.push(i);
            return gate.promise;
        })
    );

    await Promise.resolve();
    assert.deepEqual(started, [0, 1]);
    assert.equal(limit.active, 2);
    assert.equal(limit.pending, 2);

    // A failing task frees its slot for the next waiter without the count dipping.
    gates[0].reject(new Error("boom"));
    await assert.rejects(runs[0], /boom/);
    assert.deepEqual(started, [0, 1, 2]);
    assert.equal(limit.active, 2);
    assert.equal(limit.pending, 1);

    // A new caller arriving after a slot frees must queue behind the existing waiter.
    gates[1].resolve("b");
    const late = limit.run(() => "late");
    assert.equal(await runs[1], "b");
    assert.deepEqual(started, [0, 1, 2, 3]);

    gates[2].resolve("c");
    gates[3].resolve("d");
    assert.deepEqual(await Promise.all([runs[2], runs[3], late]), ["c", "d", "late"]);
    assert.equal(limit.active, 0);
    assert.equal(limit.pending, 0);
});
