import * as favoriteService from '../services/favoriteService.js';

export const getFavorites = async (req, res, next) => {
  try {
    const games = await favoriteService.getFavorites(req.user._id);
    res.json({ success: true, data: { games } });
  } catch (err) { next(err); }
};

export const addFavorite = async (req, res, next) => {
  try {
    if (req.user.role === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admins cannot add games to favorites.',
      });
    }
    const favorite = await favoriteService.addFavorite(req.user._id, req.body.gameId);
    res.status(201).json({ success: true, message: 'Added to favorites', data: { favorite } });
  } catch (err) { next(err); }
};

export const removeFavorite = async (req, res, next) => {
  try {
    if (req.user.role === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admins cannot modify favorites.',
      });
    }
    await favoriteService.removeFavorite(req.user._id, req.params.gameId);
    res.json({ success: true, message: 'Removed from favorites' });
  } catch (err) { next(err); }
};

export const checkFavorite = async (req, res, next) => {
  try {
    const isFav = await favoriteService.isFavorite(req.user._id, req.params.gameId);
    res.json({ success: true, data: { isFavorite: isFav } });
  } catch (err) { next(err); }
};
