import express from 'express';
import * as favoriteController from '../controllers/favoriteController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', favoriteController.getFavorites);
router.post('/', favoriteController.addFavorite);
router.delete('/:gameId', favoriteController.removeFavorite);
router.get('/check/:gameId', favoriteController.checkFavorite);

export default router;
