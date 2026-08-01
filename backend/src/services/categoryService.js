import Category from '../models/Category.js';
import Game from '../models/Game.js';
import { cacheOrFetch, invalidateGameCache } from '../cache/gameCache.js';
import { cacheKeys } from '../config/redis.js';

export const getCategories = async () => {
  return cacheOrFetch(cacheKeys.categories(), async () => {
    const categories = await Category.find().sort('name').lean();
    // Attach game counts
    const withCounts = await Promise.all(
      categories.map(async (cat) => {
        const count = await Game.countDocuments({
          category: { $regex: new RegExp(cat.name, 'i') },
          status: 'active',
        });
        return { ...cat, gameCount: count };
      })
    );
    return withCounts;
  });
};

export const createCategory = async (data) => {
  const category = await Category.create(data);
  await invalidateGameCache();
  return category;
};

export const updateCategory = async (id, data) => {
  const category = await Category.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!category) {
    const error = new Error('Category not found');
    error.statusCode = 404;
    throw error;
  }
  await invalidateGameCache();
  return category;
};

export const deleteCategory = async (id) => {
  const category = await Category.findByIdAndDelete(id);
  if (!category) {
    const error = new Error('Category not found');
    error.statusCode = 404;
    throw error;
  }
  await invalidateGameCache();
  return category;
};
