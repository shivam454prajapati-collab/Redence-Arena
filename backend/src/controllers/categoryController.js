import * as categoryService from '../services/categoryService.js';

export const getCategories = async (req, res, next) => {
  try {
    const categories = await categoryService.getCategories();
    res.json({ success: true, data: { categories } });
  } catch (err) { next(err); }
};
