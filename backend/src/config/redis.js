import Redis from 'ioredis';
import { env } from './env.js';

const redisConfig = {
  host: env.REDIS_HOST,
  port: env.REDIS_PORT,
  maxRetriesPerRequest: 3,
  lazyConnect: true,
  reconnectOnError: (err) => {
    const targetError = 'READONLY';
    if (err.message.includes(targetError)) return true;
    return false;
  },
};

if (env.REDIS_PASSWORD) {
  redisConfig.password = env.REDIS_PASSWORD;
}

export const redis = new Redis(redisConfig);

redis.on('connect', () => console.log('✅ Redis Connected'));
redis.on('error', (err) => console.error('❌ Redis Error:', err.message));
redis.on('close', () => console.warn('⚠️  Redis connection closed'));

export const connectRedis = async () => {
  try {
    await redis.connect();
  } catch (error) {
    console.error('❌ Redis connection failed:', error.message);
  }
};

// TTL constants (seconds)
export const TTL = {
  DEFAULT: 600,       // 10 minutes
  SHORT: 60,          // 1 minute
  LONG: 3600,         // 1 hour
};

// Key generators
export const cacheKeys = {
  games: (query = '') => `games:${query}`,
  game: (slug) => `game:${slug}`,
  trending: () => 'games:trending',
  popular: () => 'games:popular',
  newReleases: () => 'games:new',
  search: (q) => `search:${q}`,
  categories: () => 'categories:all',
  homepage: () => 'homepage:data',
  onlineUsers: () => 'online:users',
};

export default redis;
