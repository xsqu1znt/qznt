# Changelog

## 2.2.2

- Added `concurrencyLimit(maxConcurrency)`, which runs at most `maxConcurrency` tasks at once and queues the rest in call order. It exposes `run(work)`, `active`, and `pending`.
- Added `LruCache<K, V>`, a cache bounded by `maxSize` that evicts the least recently used entries first. An optional `sizeOf` weighs each value (default `1`). A value larger than `maxSize` is not stored, and setting one removes the key's existing entry without touching the rest of the cache.
- Added a `maxSize` option to `memoize` that evicts the least recently used entry once the cache grows past it. `maxAge`, rejected-promise eviction, `clear`, `delete`, and `set` work as before.
- Fixed `sum` typing: `sum(numbers)` and `sum(items, (item, index) => number)` are now separate overloads, and the selector receives the real item type instead of `unknown`. Both accept readonly arrays.
- Changed `sum` to let `NaN` propagate to the result instead of counting it as `0`.

## 2.2.1

- Fixed `formatDuration(target, "hms")` dropping whole days. HMS now uses total hours: `24h` becomes `"24 hours"`, `48h` becomes `"48 hours"`, and `25h30m` becomes `"25 hours and 30 minutes"`. HMS output below 24 hours and the `"digital"` and `"ymdhms"` styles are unchanged.
