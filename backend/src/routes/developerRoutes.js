import express from 'express';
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

// Multer storage setup for temporary file staging
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const tempDir = path.join(process.cwd(), env.UPLOAD_DIR, 'temp');
    cb(null, tempDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  },
});

const upload = multer({
  storage,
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
