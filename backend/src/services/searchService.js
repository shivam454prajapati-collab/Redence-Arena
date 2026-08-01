import Game from '../models/Game.js';
import { redis, TTL } from '../config/redis.js';

export const searchGames = async ({ q = '', page = 1, limit = 20, category } = {}) => {
  if (!q.trim()) return { games: [], pagination: { page, limit, total: 0, pages: 0 } };

  const cacheKey = `search:${q}:${page}:${category || 'all'}`;

  try {
    const cached = await redis.get(cacheKey);
    if (cached) return JSON.parse(cached);
  } catch (_) {}

  const filter = {
    status: 'active',
    $or: [
      { title: { $regex: q, $options: 'i' } },
      { tags: { $regex: q, $options: 'i' } },
      { developer: { $regex: q, $options: 'i' } },
    ],
  };

  if (category) {
    filter.category = { $regex: new RegExp(category, 'i') };
  }

  const skip = (page - 1) * limit;
  const [games, total] = await Promise.all([
    Game.find(filter).sort('-plays -rating').skip(skip).limit(limit).lean(),
    Game.countDocuments(filter),
  ]);

  const result = {
    games,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
      hasMore: page * limit < total,
    },
  };

  try {
    await redis.setex(cacheKey, TTL.SHORT, JSON.stringify(result));
  } catch (_) {}

  return result;
};
