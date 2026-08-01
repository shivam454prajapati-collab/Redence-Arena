import axios from 'axios';
import { env } from '../config/env.js';
import Game from '../models/Game.js';
import slugify from 'slugify';

const GD_BASE = env.EXTERNAL_GAME_API_URL;

const gdAxios = axios.create({
  baseURL: GD_BASE,
  timeout: 8000,
});

/**
 * Fetch a list of HTML5 games from GameDistribution API
 */
export const fetchExternalGames = async ({ page = 1, pageSize = 20, category = '' } = {}) => {
  try {
    const params = { pageSize, page, label: category || 'all' };
    const { data } = await gdAxios.get('/games/get/', { params });
    const items = data?.data || [];
    return items.map(mapGdGame);
  } catch (err) {
    console.error('[ExternalGame] fetchExternalGames error:', err.message);
    return [];
  }
};

/**
 * Look up a single game from external API by title-slug
 */
export const fetchExternalGameByQuery = async (query) => {
  try {
    const { data } = await gdAxios.get('/games/get/', {
      params: { pageSize: 5, page: 1, label: 'all', search: query },
    });
    const items = data?.data || [];
    return items.length > 0 ? mapGdGame(items[0]) : null;
  } catch (err) {
    console.error('[ExternalGame] fetchExternalGameByQuery error:', err.message);
    return null;
  }
};

/**
 * Save external game metadata to MongoDB for future requests
 */
export const saveExternalGameToDb = async (gameData) => {
  try {
    const slug = slugify(gameData.title, { lower: true, strict: true });
    const existing = await Game.findOne({ slug });
    if (existing) return existing;
    return await Game.create({ ...gameData, slug, provider: 'external' });
  } catch (err) {
    console.error('[ExternalGame] saveExternalGameToDb error:', err.message);
    return null;
  }
};

/**
 * Map GameDistribution game object to our Game schema shape
 */
const mapGdGame = (item) => {
  const title = item.title || item.name || 'Untitled Game';
  return {
    title,
    slug: slugify(title, { lower: true, strict: true }),
    description: item.description || '',
    thumbnail: item.thumb || item.assets?.find((a) => a.type === 'thumb')?.value || '',
    coverImage: item.assetUrl || item.thumb || '',
    category: item.categories?.[0] || 'Arcade',
    tags: item.tags || [],
    developer: item.companyName || 'External Developer',
    provider: 'external',
    source: 'GameDistribution',
    gameUrl: item.url || `https://html5.gamedistribution.com/${item.gameId}/`,
    rating: Math.round((item.rating || 3.5) * 10) / 10,
    plays: item.playCount || 0,
    status: 'active',
  };
};
