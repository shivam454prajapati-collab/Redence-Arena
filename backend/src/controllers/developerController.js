import User from '../models/User.js';
import Game from '../models/Game.js';
import { processGameUpload } from '../services/uploadProcessor.js';
import { deletePrefixFromCloudinary } from '../services/cloudinaryService.js';
import { invalidateGameCache } from '../cache/gameCache.js';

/**
 * @desc    Submit application to become a Developer
 * @route   POST /api/developer/apply
 * @access  Private (Registered User)
 */
export const applyForDeveloper = async (req, res, next) => {
  try {
    const { displayName, studioName, portfolioUrl, description } = req.body;

    if (!displayName || !description) {
      return res.status(400).json({
        success: false,
        message: 'Display name and a short description are required to apply.',
      });
    }

    const user = await User.findById(req.user._id);

    if (user.role === 'developer') {
      return res.status(400).json({
        success: false,
        message: 'You are already an approved developer.',
      });
    }

    if (user.developerProfile?.status === 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Your developer application is currently pending review by an admin.',
      });
    }

    user.developerProfile = {
      displayName: displayName.trim(),
      studioName: studioName ? studioName.trim() : '',
      portfolioUrl: portfolioUrl ? portfolioUrl.trim() : '',
      description: description.trim(),
      status: 'pending',
      rejectionReason: '',
      appliedAt: new Date(),
    };

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Developer application submitted successfully! An admin will review your application.',
      developerProfile: user.developerProfile,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get developer application status
 * @route   GET /api/developer/status
 * @access  Private
 */
export const getDeveloperStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({
      success: true,
      role: user.role,
      developerProfile: user.developerProfile || { status: 'none' },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get Developer Dashboard Analytics & Summary
 * @route   GET /api/developer/dashboard
 * @access  Private (Developer/Admin)
 */
export const getDeveloperDashboard = async (req, res, next) => {
  try {
    const developerId = req.user._id;

    const games = await Game.find({ developerId }).sort({ createdAt: -1 });

    const totalPlays = games.reduce((acc, g) => acc + (g.plays || 0), 0);
    const totalFavorites = games.reduce((acc, g) => acc + (g.favoritesCount || 0), 0);
    const publishedGamesCount = games.filter((g) => g.status === 'active').length;
    const pendingGamesCount = games.filter((g) => g.status === 'pending').length;
    const rejectedGamesCount = games.filter((g) => g.status === 'rejected').length;

    res.json({
      success: true,
      data: {
        summary: {
          totalGames: games.length,
          publishedGames: publishedGamesCount,
          pendingGames: pendingGamesCount,
          rejectedGames: rejectedGamesCount,
          totalPlays,
          totalFavorites,
        },
        games,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get developer's uploaded games list
 * @route   GET /api/developer/games
 * @access  Private (Developer/Admin)
 */
export const getDeveloperGames = async (req, res, next) => {
  try {
    const games = await Game.find({ developerId: req.user._id }).sort({ createdAt: -1 });
    res.json({
      success: true,
      count: games.length,
      data: games,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Upload new HTML5/WebGL Game (.zip) & Assets
 * @route   POST /api/developer/games/upload
 * @access  Private (Developer/Admin)
 */
export const uploadGame = async (req, res, next) => {
  try {
    const files = req.files || {};
    const zipFile = files['zipFile'] ? files['zipFile'][0] : null;
    const thumbnailFile = files['thumbnail'] ? files['thumbnail'][0] : null;
    const coverFile = files['coverImage'] ? files['coverImage'][0] : null;
    const screenshotFiles = files['screenshots'] || [];

    if (!zipFile) {
      return res.status(400).json({
        success: false,
        message: 'A ZIP file containing the HTML5/WebGL game build is required.',
      });
    }

    const { title, category } = req.body;
    if (!title || !category) {
      return res.status(400).json({
        success: false,
        message: 'Game title and category are required.',
      });
    }

    const newGame = await processGameUpload({
      zipFile,
      thumbnailFile,
      coverFile,
      screenshotFiles,
      gameData: req.body,
      developerUser: req.user,
    });

    res.status(201).json({
      success: true,
      message: 'Game uploaded successfully and submitted for Admin review!',
      data: newGame,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update developer's game metadata or version
 * @route   PUT /api/developer/games/:id
 * @access  Private (Developer/Admin)
 */
export const updateDeveloperGame = async (req, res, next) => {
  try {
    const game = await Game.findById(req.params.id);

    if (!game) {
      return res.status(404).json({ success: false, message: 'Game not found.' });
    }

    // Ensure user owns this game or is admin
    if (game.developerId?.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this game.',
      });
    }

    const { title, description, category, tags, version, trailerUrl, website, supportEmail, changelog } = req.body;

    if (title) game.title = title;
    if (description !== undefined) game.description = description;
    if (category) game.category = category;
    if (tags) {
      game.tags = typeof tags === 'string' ? tags.split(',').map((t) => t.trim()) : tags;
    }
    if (version) game.version = version;
    if (trailerUrl !== undefined) game.trailerUrl = trailerUrl;
    if (website !== undefined) game.website = website;
    if (supportEmail !== undefined) game.supportEmail = supportEmail;
    if (changelog !== undefined) game.changelog = changelog;

    await game.save();
    await invalidateGameCache(game.slug);

    res.json({
      success: true,
      message: 'Game updated successfully.',
      data: game,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete developer game (Only unpublished/pending/rejected games, or by Admin)
 * @route   DELETE /api/developer/games/:id
 * @access  Private (Developer/Admin)
 */
export const deleteDeveloperGame = async (req, res, next) => {
  try {
    const game = await Game.findById(req.params.id);

    if (!game) {
      return res.status(404).json({ success: false, message: 'Game not found.' });
    }

    if (game.developerId?.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this game.',
      });
    }

    // Clean up Cloudinary assets if gameFolder exists
    if (game.gameFolder) {
      await deletePrefixFromCloudinary(game.gameFolder);
    }

    await Game.findByIdAndDelete(game._id);
    await invalidateGameCache(game.slug);

    res.json({
      success: true,
      message: 'Game deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};
