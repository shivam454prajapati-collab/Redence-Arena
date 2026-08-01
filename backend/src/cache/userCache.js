import { redis, TTL } from '../config/redis.js';

const USER_SESSION_TTL = 7 * 24 * 60 * 60; // 7 days (matches refresh token)

export const cacheUserSession = async (userId, userData) => {
  if (redis.status !== 'ready') return;
  const key = `session:${userId}`;
  try {
    await redis.setex(key, USER_SESSION_TTL, JSON.stringify(userData));
  } catch (_) {}
};

export const getCachedUserSession = async (userId) => {
  if (redis.status !== 'ready') return null;
  try {
    const cached = await redis.get(`session:${userId}`);
    return cached ? JSON.parse(cached) : null;
  } catch (_) {
    return null;
  }
};

export const deleteCachedUserSession = async (userId) => {
  if (redis.status !== 'ready') return;
  try {
    await redis.del(`session:${userId}`);
  } catch (_) {}
};

export const trackOnlineUser = async (userId) => {
  if (redis.status !== 'ready') return;
  try {
    await redis.sadd('online:users', userId.toString());
    await redis.expire('online:users', 300); // 5 min
  } catch (_) {}
};

export const removeOnlineUser = async (userId) => {
  if (redis.status !== 'ready') return;
  try {
    await redis.srem('online:users', userId.toString());
  } catch (_) {}
};

export const getOnlineUsersCount = async () => {
  if (redis.status !== 'ready') return 0;
  try {
    return await redis.scard('online:users');
  } catch (_) {
    return 0;
  }
};

