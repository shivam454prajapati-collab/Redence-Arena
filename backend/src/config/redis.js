import Redis from 'ioredis';
import { env } from './env.js';

const commonOptions = {
  maxRetriesPerRequest: 3,
  lazyConnect: true,
  retryStrategy: (times) => Math.min(times * 200, 5000),
  reconnectOnError: (err) => {
    const targetError = 'READONLY';
    return err.message.includes(targetError);
  },
};

export const redis = env.REDIS_URL
  ? new Redis(env.REDIS_URL, commonOptions)
  : new Redis({
      host: env.REDIS_HOST,
      port: env.REDIS_PORT,
      ...(env.REDIS_PASSWORD ? { password: env.REDIS_PASSWORD } : {}),
      ...commonOptions,
    });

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

export const disconnectRedis = async () => {
  try {
    if (redis.status === 'ready' || redis.status === 'connect') {
      await redis.quit();
    } else {
      redis.disconnect();
    }
    console.log('✅ Redis disconnected gracefully');
  } catch (error) {
    console.error('❌ Error disconnecting Redis:', error.message);
  }
};

export const isRedisReady = () => redis.status === 'ready';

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
