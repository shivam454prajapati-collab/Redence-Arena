import admZip from 'adm-zip';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import Game from '../models/Game.js';
import { uploadFileToR2, uploadFolderToR2, getPublicUrl } from './r2Service.js';
import { env } from '../config/env.js';

// Dangerous file extensions to reject
const DISALLOWED_EXTENSIONS = [
  '.exe', '.bat', '.cmd', '.sh', '.php', '.dll', '.vbs', '.ps1',
  '.scr', '.pif', '.application', '.gadget', '.msi', '.msp', '.com'
];

/**
 * Process HTML5/WebGL ZIP Game Upload
 */
export const processGameUpload = async ({
  zipFile,
  thumbnailFile,
  coverFile,
  screenshotFiles = [],
  gameData,
  developerUser,
}) => {
  const gameId = crypto.randomUUID();
  const tempExtractDir = path.join(process.cwd(), env.UPLOAD_DIR, 'temp', `game-${gameId}`);

  try {
    // 1. Ensure temp extract directory exists
    fs.mkdirSync(tempExtractDir, { recursive: true });

    // 2. Extract ZIP
    const zip = new admZip(zipFile.path);
    zip.extractAllTo(tempExtractDir, true);

    // 3. Inspect extracted contents for security and structure
    let rootPath = tempExtractDir;
    let indexHtmlFound = false;

    const inspectDir = (dirPath) => {
      const items = fs.readdirSync(dirPath, { withFileTypes: true });

      for (const item of items) {
        const fullPath = path.join(dirPath, item.name);

        // Security Check: Directory Traversal
        const relativePath = path.relative(tempExtractDir, fullPath);
        if (relativePath.startsWith('..') || path.isAbsolute(relativePath)) {
          throw new Error(`Security Violation: Directory traversal detected in filename ${item.name}`);
        }

        if (item.isFile()) {
          const ext = path.extname(item.name).toLowerCase();
          if (DISALLOWED_EXTENSIONS.includes(ext)) {
            throw new Error(`Security Violation: Executable file standard disallowed (${item.name})`);
          }
          if (item.name.toLowerCase() === 'index.html') {
            indexHtmlFound = true;
          }
        } else if (item.isDirectory()) {
          inspectDir(fullPath);
        }
      }
    };

    inspectDir(tempExtractDir);

    // Handle case where ZIP has single top-level root folder containing index.html
    const topItems = fs.readdirSync(tempExtractDir);
    if (!indexHtmlFound) {
      if (topItems.length === 1) {
        const singleSubDir = path.join(tempExtractDir, topItems[0]);
        if (fs.statSync(singleSubDir).isDirectory()) {
          const subItems = fs.readdirSync(singleSubDir);
          if (subItems.some((name) => name.toLowerCase() === 'index.html')) {
            rootPath = singleSubDir;
            indexHtmlFound = true;
          }
        }
      }
    }

    if (!indexHtmlFound) {
      throw new Error('Validation Error: The uploaded ZIP file must contain an index.html file.');
    }

    // 4. Upload Game Files to Cloudflare R2
    const r2GameFolder = `games/${gameId}`;
    await uploadFolderToR2(rootPath, r2GameFolder);
    const gameEntryFileUrl = getPublicUrl(`${r2GameFolder}/index.html`);

    // 5. Upload Thumbnail to Cloudflare R2
    let thumbnailUrl = '';
    if (thumbnailFile) {
      const thumbExt = path.extname(thumbnailFile.originalname) || '.webp';
      const thumbKey = `thumbnails/${gameId}${thumbExt}`;
      thumbnailUrl = await uploadFileToR2(thumbKey, thumbnailFile.path);
    }

    // 6. Upload Cover Image to Cloudflare R2
    let coverImageUrl = '';
    if (coverFile) {
      const coverExt = path.extname(coverFile.originalname) || '.webp';
      const coverKey = `covers/${gameId}${coverExt}`;
      coverImageUrl = await uploadFileToR2(coverKey, coverFile.path);
    }

    // 7. Upload Screenshots (if provided)
    const screenshotUrls = [];
    if (screenshotFiles && screenshotFiles.length > 0) {
      for (let i = 0; i < screenshotFiles.length; i++) {
        const file = screenshotFiles[i];
        const ext = path.extname(file.originalname) || '.webp';
        const key = `screenshots/${gameId}/screen_${i + 1}${ext}`;
        const url = await uploadFileToR2(key, file.path);
        screenshotUrls.push(url);
      }
    }

    // 8. Clean up local temp upload files
    cleanupTempFile(zipFile?.path);
    cleanupTempFile(thumbnailFile?.path);
    cleanupTempFile(coverFile?.path);
    screenshotFiles.forEach((file) => cleanupTempFile(file?.path));
    if (fs.existsSync(tempExtractDir)) {
      fs.rmSync(tempExtractDir, { recursive: true, force: true });
    }

    // 9. Parse tags
    let parsedTags = [];
    if (typeof gameData.tags === 'string') {
      parsedTags = gameData.tags.split(',').map((t) => t.trim()).filter(Boolean);
    } else if (Array.isArray(gameData.tags)) {
      parsedTags = gameData.tags;
    }

    // 10. Save metadata in MongoDB with status: 'pending'
    const newGame = await Game.create({
      title: gameData.title,
      description: gameData.description || '',
      category: gameData.category,
      tags: parsedTags,
      developer: developerUser.developerProfile?.studioName || developerUser.name,
      developerId: developerUser._id,
      developerName: developerUser.developerProfile?.displayName || developerUser.name,
      thumbnail: thumbnailUrl,
      thumbnailUrl: thumbnailUrl,
      coverImage: coverImageUrl,
      coverImageUrl: coverImageUrl,
      screenshots: screenshotUrls,
      gameUrl: gameEntryFileUrl,
      gameEntryFile: gameEntryFileUrl,
      gameFolder: r2GameFolder,
      version: gameData.version || '1.0.0',
      provider: 'self',
      source: 'Redence Arena',
      status: 'pending',
      trailerUrl: gameData.trailerUrl || '',
      website: gameData.website || '',
      supportEmail: gameData.supportEmail || '',
      changelog: gameData.changelog || '',
    });

    return newGame;
  } catch (error) {
    // Cleanup temp extract folder on failure
    if (fs.existsSync(tempExtractDir)) {
      fs.rmSync(tempExtractDir, { recursive: true, force: true });
    }
    cleanupTempFile(zipFile?.path);
    cleanupTempFile(thumbnailFile?.path);
    cleanupTempFile(coverFile?.path);
    screenshotFiles.forEach((file) => cleanupTempFile(file?.path));
    throw error;
  }
};

function cleanupTempFile(filePath) {
  if (filePath && fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
    } catch (_) {}
  }
}
