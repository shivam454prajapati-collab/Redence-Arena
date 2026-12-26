import { redis } from '../config/redis.js';
import { env } from '../config/env.js';

const WINDOW = 60; // seconds
const MAX_REQUESTS = env.isProd ? 100 : 500;
const AUTH_MAX_REQUESTS = 10; // stricter for auth endpoints

const createLimiter = (scope, max, windowSec, perPath = false) => async (req, res, next) => {
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  const bucket = perPath ? `${scope}:${req.path}` : scope;
  const key = `ratelimit:${bucket}:${ip}`;

  try {
    const current = await redis.incr(key);
    if (current === 1) {
      await redis.expire(key, windowSec);
    }

    res.setHeader('X-RateLimit-Limit', max);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, max - current));

    if (current > max) {
      const ttl = await redis.ttl(key);
      if (ttl > 0) {
        res.setHeader('Retry-After', ttl);
      }
      return res.status(429).json({
        success: false,
        message: 'Too many requests, please try again later.',
      });
    }
    next();
  } catch {
    // Fail open if Redis is temporarily unavailable
    next();
  }
};

export const rateLimiter = createLimiter('api', MAX_REQUESTS, WINDOW, false);
export const authRateLimiter = createLimiter('auth', AUTH_MAX_REQUESTS, WINDOW, true);
