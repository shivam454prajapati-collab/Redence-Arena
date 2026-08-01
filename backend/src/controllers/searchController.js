import * as searchService from '../services/searchService.js';

export const search = async (req, res, next) => {
  try {
    const { q = '', page = 1, limit = 20, category } = req.query;
    const result = await searchService.searchGames({ q, page: +page, limit: +limit, category });
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
};
