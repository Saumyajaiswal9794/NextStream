import { Redis } from "@upstash/redis";

let redisClient;

function canUseRedis() {
  return Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
}

export function getRedisClient() {
  if (!canUseRedis()) return null;

  if (!redisClient) {
    redisClient = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
    });
  }

  return redisClient;
}

export async function getCachedManifest(cacheKey) {
  const redis = getRedisClient();
  if (!redis) return null;

  try {
    return await redis.get(cacheKey);
  } catch (error) {
    console.error("Redis read failed:", error);
    return null;
  }
}

export async function setCachedManifest(cacheKey, value, ttlSeconds) {
  const redis = getRedisClient();
  if (!redis) return;

  try {
    await redis.set(cacheKey, value, { ex: ttlSeconds });
  } catch (error) {
    console.error("Redis write failed:", error);
  }
}
