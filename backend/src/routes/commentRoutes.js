import express from 'express';
import { protect } from '../middleware/auth.js';
import {
  getGameComments,
  addGameComment,
  deleteGameComment,
} from '../controllers/commentController.js';

const router = express.Router();

router.get('/game/:slug', getGameComments);
router.post('/game/:slug', protect, addGameComment);
router.delete('/:commentId', protect, deleteGameComment);

export default router;
