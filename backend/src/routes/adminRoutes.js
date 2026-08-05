import express from 'express';
import * as adminController from '../controllers/adminController.js';
import { protect, restrictTo } from '../middleware/auth.js';

const router = express.Router();

// All admin routes require auth + admin role
router.use(protect, restrictTo('admin'));

// Stats
router.get('/stats', adminController.adminGetStats);

// Games
router.get('/games', adminController.adminGetGames);
router.post('/games', adminController.upload.fields([
  { name: 'thumbnail', maxCount: 1 },
  { name: 'coverImage', maxCount: 1 },
]), adminController.adminCreateGame);
router.put('/games/:id', adminController.upload.fields([
  { name: 'thumbnail', maxCount: 1 },
  { name: 'coverImage', maxCount: 1 },
]), adminController.adminUpdateGame);
router.delete('/games/:id', adminController.adminDeleteGame);

// Categories
router.post('/categories', adminController.adminCreateCategory);
router.delete('/categories/:id', adminController.adminDeleteCategory);

// Users & Developer Applications
router.get('/users', adminController.adminGetUsers);
router.get('/developers/pending', adminController.adminGetPendingDevelopers);
router.put('/developers/:id/approve', adminController.adminApproveDeveloper);
router.put('/developers/:id/reject', adminController.adminRejectDeveloper);

// Pending Games Review
router.get('/games/pending', adminController.adminGetPendingGames);
router.put('/games/:id/approve', adminController.adminApproveGame);
router.put('/games/:id/reject', adminController.adminRejectGame);
router.put('/games/:id/disable', adminController.adminDisableGame);

export default router;

