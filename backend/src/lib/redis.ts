import Redis from "ioredis";

let redis: Redis | null = null;

export function getRedis() {
  const redisUrl = process.env.REDIS_URL;

  if (!redisUrl) {
    return null;
  }

  if (!redis) {
    redis = new Redis(redisUrl, {
      maxRetriesPerRequest: 1,
      enableReadyCheck: true,
      lazyConnect: true,
    });
  }

  return redis;
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  const client = getRedis();
  if (!client) return null;

  try {
    const value = await client.get(key);
    return value ? (JSON.parse(value) as T) : null;
  } catch {
    return null;
  }
}

export async function cacheSet(key: string, value: unknown, ttlSeconds: number) {
  const client = getRedis();
  if (!client) return;

  try {
    await client.set(key, JSON.stringify(value), "EX", ttlSeconds);
  } catch {
    // Redis is an optimization here. The database remains the source of truth.
  }
}

export async function cacheDelete(key: string) {
  const client = getRedis();
  if (!client) return;

  try {
    await client.del(key);
  } catch {
    // Ignore cache failures.
  }
}

export async function cacheDeleteByPrefix(prefix: string) {
  const client = getRedis();
  if (!client) return;

  try {
    let cursor = "0";
    do {
      const [nextCursor, keys] = await client.scan(cursor, "MATCH", `${prefix}*`, "COUNT", 100);
      cursor = nextCursor;
      if (keys.length > 0) {
        await client.del(...keys);
      }
    } while (cursor !== "0");
  } catch {
    // Ignore cache failures.
  }
}

export async function hitRateLimit(key: string, limit: number, windowSeconds: number) {
  const client = getRedis();
  if (!client) return { limited: false, remaining: limit };

  const namespacedKey = `rate:${key}`;

  try {
    const count = await client.incr(namespacedKey);
    if (count === 1) {
      await client.expire(namespacedKey, windowSeconds);
    }

    return {
      limited: count > limit,
      remaining: Math.max(limit - count, 0),
    };
  } catch {
    return { limited: false, remaining: limit };
  }
}
