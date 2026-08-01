import { redis } from '../config/redis.js';
import { env } from '../config/env.js';

const WINDOW = 60; // seconds
const MAX_REQUESTS = env.NODE_ENV === 'production' ? 100 : 500;
const AUTH_MAX_REQUESTS = 10; // stricter for auth endpoints

const createLimiter = (max, windowSec) => async (req, res, next) => {
  const ip = req.ip || req.connection.remoteAddress || 'unknown';
  const key = `ratelimit:${req.path}:${ip}`;

  try {
    const current = await redis.incr(key);
    if (current === 1) {
      await redis.expire(key, windowSec);
    }

    res.setHeader('X-RateLimit-Limit', max);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, max - current));

    if (current > max) {
      return res.status(429).json({
        success: false,
        message: 'Too many requests, please try again later.',
      });
    }
    next();
  } catch (_) {
    // If Redis is down, allow the request
    next();
  }
};

export const rateLimiter = createLimiter(MAX_REQUESTS, WINDOW);
export const authRateLimiter = createLimiter(AUTH_MAX_REQUESTS, WINDOW);
