import * as gameService from '../services/gameService.js';
import * as categoryService from '../services/categoryService.js';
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

// ── Games ──────────────────────────────────────────────
export const adminGetGames = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, category } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (category) filter.category = { $regex: new RegExp(category, 'i') };

    const skip = (page - 1) * limit;
    const [games, total] = await Promise.all([
      Game.find(filter).sort('-createdAt').skip(skip).limit(+limit).lean(),
      Game.countDocuments(filter),
    ]);
    res.json({ success: true, data: { games, total, page: +page, pages: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
};

export const adminCreateGame = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (req.files?.thumbnail?.[0]) data.thumbnail = `/uploads/${req.files.thumbnail[0].filename}`;
    if (req.files?.coverImage?.[0]) data.coverImage = `/uploads/${req.files.coverImage[0].filename}`;
    const game = await gameService.createGame(data);
    res.status(201).json({ success: true, message: 'Game created', data: { game } });
  } catch (err) { next(err); }
};

export const adminUpdateGame = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (req.files?.thumbnail?.[0]) data.thumbnail = `/uploads/${req.files.thumbnail[0].filename}`;
    if (req.files?.coverImage?.[0]) data.coverImage = `/uploads/${req.files.coverImage[0].filename}`;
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
    const [totalUsers, totalGames, totalSessions] = await Promise.all([
      User.countDocuments(),
      Game.countDocuments(),
      GameSession.countDocuments(),
    ]);
    res.json({ success: true, data: { totalUsers, totalGames, totalSessions } });
  } catch (err) { next(err); }
};
