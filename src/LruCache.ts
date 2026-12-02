export interface LruCacheOptions<V> {
    /** The total size the cache may hold before evicting the least recently used entries. */
    maxSize: number;
    /** Returns the size of one value. @default () => 1 */
    sizeOf?: (value: V) => number;
}

/**
 * An in-memory cache bounded by total size that evicts the least recently used entries first.
 * `get` and `set` mark an entry as most recently used; `has` does not.
 * A value larger than `maxSize` is never stored, and setting one removes any existing entry for that key.
 * @example
 * const thumbnails = new LruCache<string, Buffer>({ maxSize: 50_000_000, sizeOf: b => b.byteLength });
 * thumbnails.set("card-1", buffer);
 * thumbnails.get("card-1"); // buffer, now the most recently used entry
 */
export class LruCache<K, V> {
    private entries = new Map<K, { value: V; size: number }>();
    private readonly maxSize: number;
    private readonly sizeOf: (value: V) => number;
    private totalSize = 0;

    constructor(options: LruCacheOptions<V>) {
        if (!(options.maxSize > 0)) throw new RangeError(`maxSize must be positive, got ${options.maxSize}`);
        this.maxSize = options.maxSize;
        this.sizeOf = options.sizeOf ?? (() => 1);
    }

    /** The number of entries in the cache. */
    get size(): number {
        return this.entries.size;
    }

    /** The sum of every stored value's size. */
    get currentSize(): number {
        return this.totalSize;
    }

    get(key: K): V | undefined {
        const entry = this.entries.get(key);
        if (!entry) return undefined;

        // Map keeps insertion order, so re-inserting moves the entry to the most recently used end.
        this.entries.delete(key);
        this.entries.set(key, entry);
        return entry.value;
    }

    set(key: K, value: V): this {
        const size = this.sizeOf(value);
        this.delete(key);

        // An oversized value could never fit, so skip it rather than evicting everything else.
        if (size > this.maxSize) return this;

        this.entries.set(key, { value, size });
        this.totalSize += size;

        // --- Evict least recently used entries until the new total fits ---
        for (const [oldKey, entry] of this.entries) {
            if (this.totalSize <= this.maxSize) break;
            this.entries.delete(oldKey);
            this.totalSize -= entry.size;
        }

        return this;
    }

    has(key: K): boolean {
        return this.entries.has(key);
    }

    delete(key: K): boolean {
        const entry = this.entries.get(key);
        if (!entry) return false;

        this.entries.delete(key);
        this.totalSize -= entry.size;
        return true;
    }

    clear(): void {
        this.entries.clear();
        this.totalSize = 0;
    }
}
