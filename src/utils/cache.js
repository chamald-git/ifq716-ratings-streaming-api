/**
 * Minimal in-memory TTL cache. Memoises upstream responses for a short window
 * to cut latency and protect third-party rate limits.
 */
export class TtlCache {
  constructor(ttlMs) {
    this.ttl = ttlMs;
    this.store = new Map();
  }

  get(key) {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expires) {
      this.store.delete(key);
      return undefined;
    }
    return entry.value;
  }

  set(key, value) {
    this.store.set(key, { value, expires: Date.now() + this.ttl });
  }
}