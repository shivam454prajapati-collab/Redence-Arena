import express from 'express';
import * as gameController from '../controllers/gameController.js';
import { optionalAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/homepage', gameController.getHomepageData);
router.get('/trending', gameController.getTrending);
router.get('/popular', gameController.getPopular);
router.get('/new', gameController.getNewReleases);
router.get('/featured', gameController.getFeatured);
router.get('/', gameController.getGames);
router.get('/:slug', optionalAuth, gameController.getGameBySlug);

export default router;
