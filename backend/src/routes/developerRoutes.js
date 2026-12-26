import express from 'express';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { env } from '../config/env.js';
import { protect, authorize } from '../middleware/auth.js';
import {
  applyForDeveloper,
  getDeveloperStatus,
  getDeveloperDashboard,
  getDeveloperGames,
  uploadGame,
  updateDeveloperGame,
  deleteDeveloperGame,
} from '../controllers/developerController.js';

const router = express.Router();

const ALLOWED_IMAGE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const ALLOWED_ZIP_MIME = new Set([
  'application/zip',
  'application/x-zip-compressed',
  'application/octet-stream',
]);

// Multer storage setup for temporary file staging
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const tempDir = path.join(process.cwd(), env.UPLOAD_DIR, 'temp');
    fs.mkdirSync(tempDir, { recursive: true });
    cb(null, tempDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (file.fieldname === 'zipFile') {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext === '.zip' && ALLOWED_ZIP_MIME.has(file.mimetype)) {
      return cb(null, true);
    }
    return cb(Object.assign(new Error('Only valid .zip archives are allowed for game uploads'), { statusCode: 400 }));
  }
  if (ALLOWED_IMAGE_MIME.has(file.mimetype)) {
    return cb(null, true);
  }
  return cb(Object.assign(new Error(`Invalid image file type for ${file.fieldname}`), { statusCode: 400 }));
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: env.MAX_GAME_ZIP_SIZE, // 500 MB max for game ZIP
  },
});

const gameUploadMiddleware = upload.fields([
  { name: 'zipFile', maxCount: 1 },
  { name: 'thumbnail', maxCount: 1 },
  { name: 'coverImage', maxCount: 1 },
  { name: 'screenshots', maxCount: 5 },
]);

// ── Developer Routes ──────────────────────────────────────────────
router.post('/apply', protect, applyForDeveloper);
router.get('/status', protect, getDeveloperStatus);

// Restricted to approved Developers or Admins
router.use(protect, authorize('developer', 'admin'));

router.get('/dashboard', getDeveloperDashboard);
router.get('/games', getDeveloperGames);
router.post('/games/upload', gameUploadMiddleware, uploadGame);
router.put('/games/:id', updateDeveloperGame);
router.delete('/games/:id', deleteDeveloperGame);

export default router;
