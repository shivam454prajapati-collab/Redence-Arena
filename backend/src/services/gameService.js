import Game from '../models/Game.js';
import { cacheOrFetch, invalidateGameCache } from '../cache/gameCache.js';
import { cacheKeys, TTL } from '../config/redis.js';
import { fetchExternalGameByQuery, saveExternalGameToDb } from './externalGameService.js';
import slugify from 'slugify';

const PAGE_SIZE = 20;

export const getGames = async ({ page = 1, limit = PAGE_SIZE, category, status = 'active', sort = '-createdAt' } = {}) => {
  const cacheKey = cacheKeys.games(`${page}:${limit}:${category || 'all'}:${sort}`);

  return cacheOrFetch(cacheKey, async () => {
    const filter = { status };
    if (category) filter.category = { $regex: new RegExp(category, 'i') };

    const skip = (page - 1) * limit;
    const [games, total] = await Promise.all([
      Game.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      Game.countDocuments(filter),
    ]);

    return {
      games,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
        hasMore: page * limit < total,
      },
    };
  });
};

export const getGameBySlug = async (slug) => {
  const cacheKey = cacheKeys.game(slug);

  return cacheOrFetch(cacheKey, async () => {
    // 1. Check MongoDB
    let game = await Game.findOne({ slug, status: 'active' }).lean();

    // 2. Fallback to external API
    if (!game) {
      const externalGame = await fetchExternalGameByQuery(slug.replace(/-/g, ' '));
      if (externalGame) {
        game = await saveExternalGameToDb(externalGame);
        if (game) game = game.toObject ? game.toObject() : game;
      }
    }

    return game || null;
  });
};

export const getTrending = async (limit = 12) => {
  return cacheOrFetch(cacheKeys.trending(), async () => {
    return Game.find({ status: 'active', isTrending: true })
      .sort('-plays -rating')
      .limit(limit)
      .lean();
  });
};

export const getPopular = async (limit = 12) => {
  return cacheOrFetch(cacheKeys.popular(), async () => {
    return Game.find({ status: 'active' })
      .sort('-plays')
      .limit(limit)
      .lean();
  });
};

export const getNewReleases = async (limit = 12) => {
  return cacheOrFetch(cacheKeys.newReleases(), async () => {
    return Game.find({ status: 'active' })
      .sort('-createdAt')
      .limit(limit)
      .lean();
  });
};

export const getFeatured = async () => {
  return cacheOrFetch('games:featured', async () => {
    return Game.find({ status: 'active', isFeatured: true })
      .sort('-rating')
      .limit(5)
      .lean();
  });
};

export const getTopRated = async (limit = 12) => {
  return cacheOrFetch('games:top-rated', async () => {
    return Game.find({ status: 'active' })
      .sort('-rating -plays')
      .limit(limit)
      .lean();
  });
};

export const getGamesByCategory = async (category, limit = 12) => {
  const cacheKey = `games:cat:${category}`;
  return cacheOrFetch(cacheKey, async () => {
    return Game.find({ category: { $regex: new RegExp(category, 'i') }, status: 'active' })
      .sort('-plays')
      .limit(limit)
      .lean();
  });
};

export const getRelatedGames = async (gameId, category, limit = 8) => {
  return Game.find({
    _id: { $ne: gameId },
    category: { $regex: new RegExp(category, 'i') },
    status: 'active',
  })
    .sort('-plays')
    .limit(limit)
    .lean();
};

export const createGame = async (data) => {
  const game = await Game.create(data);
  await invalidateGameCache(game.slug);
  return game;
};

export const updateGame = async (id, data) => {
  const game = await Game.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!game) {
    const error = new Error('Game not found');
    error.statusCode = 404;
    throw error;
  }
  await invalidateGameCache(game.slug);
  return game;
};

export const deleteGame = async (id) => {
  const game = await Game.findByIdAndDelete(id);
  if (!game) {
    const error = new Error('Game not found');
    error.statusCode = 404;
    throw error;
  }
  await invalidateGameCache(game.slug);
  return game;
};

export const incrementPlays = async (slug) => {
  const game = await Game.findOneAndUpdate(
    { slug },
    { $inc: { plays: 1 } },
    { new: true }
  );
  return game;
};

export const getHomepageData = async () => {
  return cacheOrFetch(cacheKeys.homepage(), async () => {
    const [featured, trending, popular, newReleases, topRated] = await Promise.all([
      getFeatured(),
      getTrending(12),
      getPopular(12),
      getNewReleases(12),
      getTopRated(12),
    ]);

    const categories = ['Action', 'Adventure', 'Puzzle', 'Racing', 'Sports', 'Arcade', 'Strategy'];
    const categoryRows = await Promise.all(
      categories.map(async (cat) => ({
        category: cat,
        games: await getGamesByCategory(cat, 8),
      }))
    );

    return { featured, trending, popular, newReleases, topRated, categoryRows };
  });
};
