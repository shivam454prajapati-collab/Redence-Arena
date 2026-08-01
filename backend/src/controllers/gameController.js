import * as gameService from '../services/gameService.js';
import { incrementPlays } from '../services/gameService.js';
import GameSession from '../models/GameSession.js';

export const getGames = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, category, sort = '-createdAt' } = req.query;
    const data = await gameService.getGames({ page: +page, limit: +limit, category, sort });
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

export const getGameBySlug = async (req, res, next) => {
  try {
    const game = await gameService.getGameBySlug(req.params.slug);
    if (!game) {
      return res.status(404).json({ success: false, message: 'Game not found' });
    }
    // Track play session if user is authenticated
    if (req.user) {
      await GameSession.create({ userId: req.user._id, gameId: game._id }).catch(() => {});
      await incrementPlays(game.slug).catch(() => {});
    }
    const related = await gameService.getRelatedGames(game._id, game.category);
    res.json({ success: true, data: { game, related } });
  } catch (err) { next(err); }
};

export const getTrending = async (req, res, next) => {
  try {
    const games = await gameService.getTrending(+req.query.limit || 12);
    res.json({ success: true, data: { games } });
  } catch (err) { next(err); }
};

export const getPopular = async (req, res, next) => {
  try {
    const games = await gameService.getPopular(+req.query.limit || 12);
    res.json({ success: true, data: { games } });
  } catch (err) { next(err); }
};

export const getNewReleases = async (req, res, next) => {
  try {
    const games = await gameService.getNewReleases(+req.query.limit || 12);
    res.json({ success: true, data: { games } });
  } catch (err) { next(err); }
};

export const getFeatured = async (req, res, next) => {
  try {
    const games = await gameService.getFeatured();
    res.json({ success: true, data: { games } });
  } catch (err) { next(err); }
};

export const getHomepageData = async (req, res, next) => {
  try {
    const data = await gameService.getHomepageData();
    res.json({ success: true, data });
  } catch (err) { next(err); }
};
