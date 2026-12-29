import axios from 'axios';
import slugify from 'slugify';

const GM_FEED_URL = 'https://gamemonetize.com/feed.php';

const gmAxios = axios.create({
  timeout: 15000,
  headers: {
    'User-Agent': 'RedenceArena/1.0 (+https://redencearena.com)',
  },
});

const CATEGORY_NORMALIZATION = {
  '3D': 'Action',
  '2 Player': 'Multiplayer',
  Boys: 'Action',
  Girls: 'Arcade',
  Hypercasual: 'Arcade',
  Driving: 'Racing',
  Shooting: 'Shooter',
  Stickman: 'Action',
  Soccer: 'Sports',
  BabyHazel: 'Casual',
};

const parseTags = (rawTags) => {
  if (Array.isArray(rawTags)) {
    return rawTags.map((t) => String(t).trim().toLowerCase()).filter(Boolean);
  }
  if (typeof rawTags === 'string') {
    return rawTags
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 10);
  }
  return [];
};

const normalizeCategory = (rawCategory) => {
  const clean = String(rawCategory || 'Arcade').trim();
  return CATEGORY_NORMALIZATION[clean] || clean || 'Arcade';
};

export const mapGameMonetizeGame = (item) => {
  const title = String(item?.title || '').trim();
  const gameUrl = String(item?.url || '').trim();
  const thumbnail = String(item?.thumb || '').trim();

  if (!title || !gameUrl || !gameUrl.startsWith('https://')) {
    return null;
  }

  const slug = slugify(title, { lower: true, strict: true });
  if (!slug) return null;

  const descriptionParts = [];
  if (item.description) descriptionParts.push(String(item.description).trim());
  if (item.instructions) {
    descriptionParts.push(`Controls: ${String(item.instructions).trim()}`);
  }

  return {
    title: title.slice(0, 100),
    slug,
    description: descriptionParts.join('\n\n').slice(0, 2000),
    thumbnail,
    thumbnailUrl: thumbnail,
    coverImage: thumbnail,
    coverImageUrl: thumbnail,
    category: normalizeCategory(item.category),
    tags: parseTags(item.tags),
    developer: 'GameMonetize Partner',
    provider: 'external',
    source: 'GameMonetize',
    gameUrl,
    gameEntryFile: gameUrl,
    rating: 4.0,
    plays: 0,
    status: 'active',
  };
};

/**
 * Fetch HTML5 games from GameMonetize's official public JSON feed
 */
export const fetchGameMonetizeGames = async ({ num = 100, page = 1, category = '' } = {}) => {
  const params = {
    format: 0,
    num: Math.min(Math.max(Number(num) || 20, 1), 100),
    page: Math.max(Number(page) || 1, 1),
  };
  if (category) {
    params.category = category;
  }

  const { data } = await gmAxios.get(GM_FEED_URL, { params });
  if (!Array.isArray(data)) {
    throw new Error('Unexpected response format from GameMonetize feed');
  }

  return data.map(mapGameMonetizeGame).filter(Boolean);
};
