/**
 * Minimal fixed-window, in-memory rate limiter keyed by client IP.
 * Good enough for a single backend instance; swap for Redis/Upstash
 * if the API is ever scaled horizontally.
 */
export interface RateLimitResult {
  allowed: boolean
  remaining: number
  retryAfterSeconds: number
}

export class RateLimiter {
  private hits = new Map<string, { count: number; resetAt: number }>()

  constructor(
    private readonly max: number,
    private readonly windowMs: number,
    private readonly now: () => number = Date.now,
  ) {
    // Periodically evict expired buckets so memory can't grow unbounded.
    const timer = setInterval(() => this.sweep(), Math.max(windowMs, 60_000))
    timer.unref?.()
  }

  check(key: string): RateLimitResult {
    const now = this.now()
    const entry = this.hits.get(key)

    if (!entry || entry.resetAt <= now) {
      this.hits.set(key, { count: 1, resetAt: now + this.windowMs })
      return { allowed: true, remaining: this.max - 1, retryAfterSeconds: 0 }
    }

    if (entry.count >= this.max) {
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds: Math.ceil((entry.resetAt - now) / 1000),
      }
    }

    entry.count += 1
    return { allowed: true, remaining: this.max - entry.count, retryAfterSeconds: 0 }
  }

  private sweep() {
    const now = this.now()
    for (const [key, entry] of this.hits) if (entry.resetAt <= now) this.hits.delete(key)
  }
}
