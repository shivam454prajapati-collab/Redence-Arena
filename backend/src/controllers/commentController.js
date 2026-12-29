import xss from 'xss';
import Comment from '../models/Comment.js';
import Game from '../models/Game.js';
import { invalidateGameCache } from '../cache/gameCache.js';

const LINK_PATTERN = /(https?:\/\/|www\.)\S+/i;

const recalculateGameRating = async (gameId, slug) => {
  const stats = await Comment.aggregate([
    { $match: { gameId, rating: { $gte: 1, $lte: 5 } } },
    { $group: { _id: '$gameId', avgRating: { $avg: '$rating' } } },
  ]);

  if (stats.length > 0) {
    const rounded = Math.round(stats[0].avgRating * 10) / 10;
    await Game.findByIdAndUpdate(gameId, { rating: rounded });
    await invalidateGameCache(slug);
  }
};

export const getGameComments = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const page = Math.max(parseInt(req.query.page || '1', 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit || '20', 10) || 20, 1), 50);

    const game = await Game.findOne({ slug, status: 'active' }).select('_id').lean();
    if (!game) {
      return res.status(404).json({ success: false, message: 'Game not found' });
    }

    const skip = (page - 1) * limit;
    const [comments, total] = await Promise.all([
      Comment.find({ gameId: game._id }).sort('-createdAt').skip(skip).limit(limit).lean(),
      Comment.countDocuments({ gameId: game._id }),
    ]);

    res.json({
      success: true,
      data: {
        comments,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

export const addGameComment = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const rawContent = typeof req.body?.content === 'string' ? req.body.content.trim() : '';
    const cleaned = xss(rawContent, { whiteList: {}, stripIgnoreTag: true }).trim();

    if (!cleaned) {
      return res.status(400).json({ success: false, message: 'Comment cannot be empty' });
    }
    if (cleaned.length > 500) {
      return res.status(400).json({ success: false, message: 'Comment cannot exceed 500 characters' });
    }
    if (LINK_PATTERN.test(cleaned)) {
      return res.status(400).json({ success: false, message: 'Links are not allowed in comments' });
    }

    let rating = null;
    if (req.body?.rating !== undefined && req.body?.rating !== null && req.body?.rating !== '') {
      const parsed = Number(req.body.rating);
      if (!Number.isInteger(parsed) || parsed < 1 || parsed > 5) {
        return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
      }
      rating = parsed;
    }

    const game = await Game.findOne({ slug, status: 'active' }).select('_id slug').lean();
    if (!game) {
      return res.status(404).json({ success: false, message: 'Game not found' });
    }

    const comment = await Comment.create({
      gameId: game._id,
      userId: req.user._id,
      userName: req.user.name || 'Player',
      content: cleaned,
      rating,
    });

    if (rating !== null) {
      await recalculateGameRating(game._id, game.slug);
    }

    res.status(201).json({
      success: true,
      message: 'Comment posted',
      data: { comment },
    });
  } catch (err) {
    next(err);
  }
};

export const deleteGameComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    const isOwner = comment.userId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this comment' });
    }

    const game = await Game.findById(comment.gameId).select('_id slug').lean();
    await Comment.findByIdAndDelete(comment._id);

    if (game && comment.rating !== null) {
      await recalculateGameRating(game._id, game.slug);
    }

    res.json({ success: true, message: 'Comment deleted' });
  } catch (err) {
    next(err);
  }
};
