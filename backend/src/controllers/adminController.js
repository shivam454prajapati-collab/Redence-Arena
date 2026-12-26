import * as gameService from '../services/gameService.js';
import * as categoryService from '../services/categoryService.js';
import { invalidateGameCache } from '../cache/gameCache.js';
import { uploadFileToCloudinary } from '../services/cloudinaryService.js';
import User from '../models/User.js';
import Game from '../models/Game.js';
import GameSession from '../models/GameSession.js';
import multer from 'multer';
import path from 'path';
import { env } from '../config/env.js';
import fs from 'fs';

// Multer config for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = env.UPLOAD_DIR;
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`);
  },
});

export const upload = multer({
  storage,
  limits: { fileSize: env.MAX_FILE_SIZE },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    const isValid = allowed.test(file.mimetype) && allowed.test(path.extname(file.originalname).toLowerCase());
    cb(isValid ? null : new Error('Only image files are allowed'), isValid);
  },
});

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// ── Games ──────────────────────────────────────────────
export const adminGetGames = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, category } = req.query;
    const filter = {};
    if (typeof status === 'string' && status) filter.status = status;
    if (typeof category === 'string' && category.trim()) {
      filter.category = { $regex: new RegExp(`^${escapeRegex(category.trim())}$`, 'i') };
    }

    const skip = (page - 1) * limit;
    const [games, total] = await Promise.all([
      Game.find(filter).sort('-createdAt').skip(skip).limit(+limit).lean(),
      Game.countDocuments(filter),
    ]);
    res.json({ success: true, data: { games, total, page: +page, pages: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
};

const uploadAdminImage = async (file, folder) => {
  try {
    const ext = path.extname(file.originalname).toLowerCase() || '.webp';
    const key = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`;
    return await uploadFileToCloudinary(key, file.path, { resourceType: 'image' });
  } finally {
    if (file.path && fs.existsSync(file.path)) {
      try { fs.unlinkSync(file.path); } catch {}
    }
  }
};

export const adminCreateGame = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (req.files?.thumbnail?.[0]) {
      data.thumbnail = await uploadAdminImage(req.files.thumbnail[0], 'thumbnails');
      data.thumbnailUrl = data.thumbnail;
    }
    if (req.files?.coverImage?.[0]) {
      data.coverImage = await uploadAdminImage(req.files.coverImage[0], 'covers');
      data.coverImageUrl = data.coverImage;
    }
    const game = await gameService.createGame(data);
    res.status(201).json({ success: true, message: 'Game created', data: { game } });
  } catch (err) { next(err); }
};

export const adminUpdateGame = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (req.files?.thumbnail?.[0]) {
      data.thumbnail = await uploadAdminImage(req.files.thumbnail[0], 'thumbnails');
      data.thumbnailUrl = data.thumbnail;
    }
    if (req.files?.coverImage?.[0]) {
      data.coverImage = await uploadAdminImage(req.files.coverImage[0], 'covers');
      data.coverImageUrl = data.coverImage;
    }
    const game = await gameService.updateGame(req.params.id, data);
    res.json({ success: true, message: 'Game updated', data: { game } });
  } catch (err) { next(err); }
};

export const adminDeleteGame = async (req, res, next) => {
  try {
    await gameService.deleteGame(req.params.id);
    res.json({ success: true, message: 'Game deleted' });
  } catch (err) { next(err); }
};

// ── Categories ──────────────────────────────────────────────
export const adminCreateCategory = async (req, res, next) => {
  try {
    const category = await categoryService.createCategory(req.body);
    res.status(201).json({ success: true, data: { category } });
  } catch (err) { next(err); }
};

export const adminDeleteCategory = async (req, res, next) => {
  try {
    await categoryService.deleteCategory(req.params.id);
    res.json({ success: true, message: 'Category deleted' });
  } catch (err) { next(err); }
};

// ── Users ──────────────────────────────────────────────
export const adminGetUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;
    const [users, total] = await Promise.all([
      User.find().select('-password -refreshToken').sort('-createdAt').skip(skip).limit(+limit).lean(),
      User.countDocuments(),
    ]);
    res.json({ success: true, data: { users, total, page: +page, pages: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
};

export const adminGetStats = async (req, res, next) => {
  try {
    const [totalUsers, totalGames, totalSessions, pendingGames, pendingDevelopers] = await Promise.all([
      User.countDocuments(),
      Game.countDocuments(),
      GameSession.countDocuments(),
      Game.countDocuments({ status: 'pending' }),
      User.countDocuments({ 'developerProfile.status': 'pending' }),
    ]);
    res.json({ success: true, data: { totalUsers, totalGames, totalSessions, pendingGames, pendingDevelopers } });
  } catch (err) { next(err); }
};

// ── Developer Applications ──────────────────────────────────
export const adminGetPendingDevelopers = async (req, res, next) => {
  try {
    const users = await User.find({ 'developerProfile.status': 'pending' })
      .select('name email avatar developerProfile createdAt')
      .sort('-developerProfile.appliedAt');
    res.json({ success: true, count: users.length, data: users });
  } catch (err) { next(err); }
};

export const adminApproveDeveloper = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.role = 'developer';
    if (!user.developerProfile) user.developerProfile = {};
    user.developerProfile.status = 'approved';
    user.developerProfile.approvedAt = new Date();

    await user.save();
    res.json({ success: true, message: `Approved ${user.name} as a Developer.`, data: user });
  } catch (err) { next(err); }
};

export const adminRejectDeveloper = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    if (!user.developerProfile) user.developerProfile = {};
    user.developerProfile.status = 'rejected';
    user.developerProfile.rejectionReason = reason || 'Application did not meet guidelines.';

    await user.save();
    res.json({ success: true, message: `Developer application for ${user.name} rejected.`, data: user });
  } catch (err) { next(err); }
};

// ── Pending Games Review ──────────────────────────────────
export const adminGetPendingGames = async (req, res, next) => {
  try {
    const games = await Game.find({ status: 'pending' })
      .populate('developerId', 'name email developerProfile')
      .sort('-createdAt');
    res.json({ success: true, count: games.length, data: games });
  } catch (err) { next(err); }
};

export const adminApproveGame = async (req, res, next) => {
  try {
    const game = await Game.findById(req.params.id);
    if (!game) return res.status(404).json({ success: false, message: 'Game not found' });

    game.status = 'active';
    game.approvedAt = new Date();
    game.publishedAt = new Date();
    await game.save();

    await invalidateGameCache(game.slug);

    res.json({ success: true, message: `Game "${game.title}" approved and published!`, data: game });
  } catch (err) { next(err); }
};

export const adminRejectGame = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const game = await Game.findById(req.params.id);
    if (!game) return res.status(404).json({ success: false, message: 'Game not found' });

    game.status = 'rejected';
    game.rejectionReason = reason || 'Game content or build failed quality checks.';
    await game.save();

    await invalidateGameCache(game.slug);

    res.json({ success: true, message: `Game "${game.title}" rejected.`, data: game });
  } catch (err) { next(err); }
};

export const adminDisableGame = async (req, res, next) => {
  try {
    const game = await Game.findById(req.params.id);
    if (!game) return res.status(404).json({ success: false, message: 'Game not found' });

    game.status = 'disabled';
    await game.save();

    await invalidateGameCache(game.slug);

    res.json({ success: true, message: `Game "${game.title}" disabled.`, data: game });
  } catch (err) { next(err); }
};

