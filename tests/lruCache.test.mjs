import assert from "node:assert/strict";
import test from "node:test";

import { LruCache } from "../dist/index.js";

test("LruCache evicts the least recently used entry, with get refreshing recency", () => {
    const cache = new LruCache({ maxSize: 2 });
    cache.set("a", 1).set("b", 2);
    assert.equal(cache.get("a"), 1);

    cache.set("c", 3);
    assert.equal(cache.has("b"), false);
    assert.equal(cache.get("a"), 1);
    assert.equal(cache.get("c"), 3);
    assert.equal(cache.size, 2);
});

test("LruCache evicts by total size and tracks currentSize", () => {
    const cache = new LruCache({ maxSize: 10, sizeOf: v => v.length });
    cache.set("a", "xxxx").set("b", "xxxx");
    assert.equal(cache.currentSize, 8);

    cache.set("c", "xxxxxx");
    assert.equal(cache.has("a"), false);
    assert.equal(cache.has("b"), true);
    assert.equal(cache.currentSize, 10);

    cache.set("b", "x");
    assert.equal(cache.currentSize, 7);
    cache.delete("c");
    assert.equal(cache.currentSize, 1);
});

test("LruCache skips an oversized value without wiping other entries", () => {
    const cache = new LruCache({ maxSize: 5, sizeOf: v => v.length });
    cache.set("keep", "xx").set("big", "xx");

    cache.set("big", "xxxxxx");
    assert.equal(cache.has("big"), false);
    assert.equal(cache.get("keep"), "xx");
    assert.equal(cache.size, 1);
    assert.equal(cache.currentSize, 2);
});
