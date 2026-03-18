import { Redis } from "@upstash/redis";
import { env } from "../config/env.js";

let redisClient: Redis | null = null;

function getRedisClient() {
  if (!env.UPSTASH_REDIS_REST_URL || !env.UPSTASH_REDIS_REST_TOKEN) {
    return null;
  }

  if (!redisClient) {
    redisClient = new Redis({
      url: env.UPSTASH_REDIS_REST_URL,
      token: env.UPSTASH_REDIS_REST_TOKEN,
    });
  }

  return redisClient;
}

export async function getCachedManifest(cacheKey: string) {
  const redis = getRedisClient();
  if (!redis) return null;

  try {
    return await redis.get<{ manifestUrl: string; expiresAt: number }>(cacheKey);
  } catch {
    return null;
  }
}

export async function setCachedManifest(cacheKey: string, value: object, ttlSeconds: number) {
  const redis = getRedisClient();
  if (!redis) return;

  try {
    await redis.set(cacheKey, value, { ex: ttlSeconds });
  } catch {
    // ignore cache write failures
  }
}
