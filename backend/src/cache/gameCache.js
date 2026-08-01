import { redis, cacheKeys, TTL } from '../config/redis.js';
import Game from '../models/Game.js';

/**
 * Get cached value or fetch from DB and cache it
 */
export const cacheOrFetch = async (key, fetchFn, ttl = TTL.DEFAULT) => {
  try {
    const cached = await redis.get(key);
    if (cached) return JSON.parse(cached);
  } catch (_) {}

  const data = await fetchFn();
  try {
    await redis.setex(key, ttl, JSON.stringify(data));
  } catch (_) {}
  return data;
};

/**
 * Invalidate all game-related cache keys
 */
export const invalidateGameCache = async (slug = null) => {
  try {
    const keys = [
      cacheKeys.trending(),
      cacheKeys.popular(),
      cacheKeys.newReleases(),
      cacheKeys.homepage(),
      cacheKeys.categories(),
    ];

    if (slug) {
      keys.push(cacheKeys.game(slug));
    }

    // Scan and delete wildcard keys like games:*
    const wildcardPatterns = ['games:*', 'search:*'];
    for (const pattern of wildcardPatterns) {
      let cursor = '0';
      do {
        const [nextCursor, foundKeys] = await redis.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
        cursor = nextCursor;
        if (foundKeys.length > 0) {
          await redis.del(...foundKeys);
        }
      } while (cursor !== '0');
    }

    if (keys.length > 0) {
      await redis.del(...keys);
    }
  } catch (err) {
    console.error('Cache invalidation error:', err.message);
  }
};

/**
 * Increment play count in Redis and sync to DB periodically
 */
export const incrementPlayCount = async (gameId) => {
  try {
    const playKey = `plays:${gameId}`;
    const count = await redis.incr(playKey);

    // Sync to DB every 10 plays
    if (count % 10 === 0) {
      await Game.findByIdAndUpdate(gameId, { $inc: { plays: 10 } });
      await redis.set(playKey, 0);
    }
  } catch (err) {
    // Fallback: update DB directly
    try {
      await Game.findByIdAndUpdate(gameId, { $inc: { plays: 1 } });
    } catch (_) {}
  }
};
