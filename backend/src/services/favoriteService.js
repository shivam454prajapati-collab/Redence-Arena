import Favorite from '../models/Favorite.js';
import Game from '../models/Game.js';

export const getFavorites = async (userId) => {
  const favorites = await Favorite.find({ userId })
    .populate('gameId', 'title slug thumbnail category rating plays')
    .sort('-createdAt')
    .lean();

  return favorites.map((f) => f.gameId).filter(Boolean);
};

export const addFavorite = async (userId, gameId) => {
  const game = await Game.findById(gameId);
  if (!game) {
    const error = new Error('Game not found');
    error.statusCode = 404;
    throw error;
  }

  const existing = await Favorite.findOne({ userId, gameId });
  if (existing) {
    const error = new Error('Game already in favorites');
    error.statusCode = 409;
    throw error;
  }

  const favorite = await Favorite.create({ userId, gameId });
  return favorite;
};

export const removeFavorite = async (userId, gameId) => {
  const result = await Favorite.findOneAndDelete({ userId, gameId });
  if (!result) {
    const error = new Error('Favorite not found');
    error.statusCode = 404;
    throw error;
  }
  return result;
};

export const isFavorite = async (userId, gameId) => {
  const favorite = await Favorite.findOne({ userId, gameId });
  return !!favorite;
};
