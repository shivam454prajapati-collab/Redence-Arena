import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';
import path from 'path';
import { env } from '../config/env.js';

const isCloudinaryConfigured = Boolean(
  env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET
);

const rootFolder = (env.CLOUDINARY_FOLDER || 'redence-arena').replace(/^\/+|\/+$/g, '');

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  console.log('☁️ Cloudinary Storage Service initialized');
} else {
  console.log('ℹ️ Cloudinary credentials not provided. Using local mock storage at /uploads/cloudinary-mock');
}

const normalizeKey = (key) => key.replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');

const buildPublicId = (key, resourceType) => {
  const cleanKey = normalizeKey(key);
  const fullPath = rootFolder ? `${rootFolder}/${cleanKey}` : cleanKey;
  if (resourceType === 'image' || resourceType === 'video') {
    const ext = path.posix.extname(fullPath);
    return ext ? fullPath.slice(0, -ext.length) : fullPath;
  }
  // For 'raw' files (HTML/JS/CSS/WASM), keep extension so relative URLs resolve cleanly
  return fullPath;
};

const getLocalMockUrl = (key) => {
  const cleanKey = normalizeKey(key);
  return `http://localhost:${env.PORT}/uploads/cloudinary-mock/${cleanKey}`;
};

const saveLocalMock = (key, buffer) => {
  const cleanKey = normalizeKey(key);
  const localPath = path.join(process.cwd(), env.UPLOAD_DIR, 'cloudinary-mock', cleanKey);
  fs.mkdirSync(path.dirname(localPath), { recursive: true });
  fs.writeFileSync(localPath, buffer);
  return getLocalMockUrl(cleanKey);
};

/**
 * Upload a file from disk to Cloudinary (or local mock fallback when unconfigured)
 */
export const uploadFileToCloudinary = async (key, filePath, options = {}) => {
  const resourceType = options.resourceType || 'auto';

  if (isCloudinaryConfigured) {
    const publicId = buildPublicId(key, resourceType);
    const result = await cloudinary.uploader.upload(filePath, {
      public_id: publicId,
      resource_type: resourceType,
      overwrite: true,
      invalidate: true,
      ...options.uploadOptions,
    });
    return result.secure_url;
  }

  const buffer = fs.readFileSync(filePath);
  return saveLocalMock(key, buffer);
};

/**
 * Upload a Buffer to Cloudinary (or local mock fallback when unconfigured)
 */
export const uploadBufferToCloudinary = async (key, buffer, options = {}) => {
  const resourceType = options.resourceType || 'auto';

  if (isCloudinaryConfigured) {
    const publicId = buildPublicId(key, resourceType);
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          public_id: publicId,
          resource_type: resourceType,
          overwrite: true,
          invalidate: true,
          ...options.uploadOptions,
        },
        (error, res) => {
          if (error) return reject(error);
          resolve(res);
        }
      );
      stream.end(buffer);
    });
    return result.secure_url;
  }

  return saveLocalMock(key, buffer);
};

/**
 * Recursively upload a local game folder to Cloudinary as raw assets,
 * preserving relative paths so index.html references resolve cleanly.
 */
export const uploadFolderToCloudinary = async (localFolderPath, prefix) => {
  const cleanPrefix = normalizeKey(prefix);
  const uploadedFiles = [];

  const walkAndUpload = async (dirPath, relativeDir = '') => {
    const items = fs.readdirSync(dirPath, { withFileTypes: true });

    for (const item of items) {
      const fullPath = path.join(dirPath, item.name);
      const relativePath = path.join(relativeDir, item.name).replace(/\\/g, '/');

      if (item.isDirectory()) {
        await walkAndUpload(fullPath, relativePath);
      } else if (item.isFile()) {
        const key = `${cleanPrefix}/${relativePath}`;
        const url = await uploadFileToCloudinary(key, fullPath, {
          resourceType: 'raw',
        });
        uploadedFiles.push({ key, relativePath, url });
      }
    }
  };

  await walkAndUpload(localFolderPath);
  return uploadedFiles;
};

/**
 * Delete all Cloudinary assets under a folder prefix (raw + image + video)
 */
export const deletePrefixFromCloudinary = async (prefix) => {
  const cleanPrefix = normalizeKey(prefix);
  if (!cleanPrefix) return;

  if (isCloudinaryConfigured) {
    const fullPrefix = rootFolder ? `${rootFolder}/${cleanPrefix}/` : `${cleanPrefix}/`;
    const resourceTypes = ['raw', 'image', 'video'];

    for (const resourceType of resourceTypes) {
      try {
        await cloudinary.api.delete_resources_by_prefix(fullPrefix, {
          resource_type: resourceType,
          invalidate: true,
        });
      } catch (err) {
        console.error(`Error deleting ${resourceType} prefix ${fullPrefix} from Cloudinary:`, err.message);
      }
    }

    try {
      await cloudinary.api.delete_folder(fullPrefix.replace(/\/$/, ''));
    } catch {
      // Folder may not exist or already be empty
    }
    return;
  }

  const localDir = path.join(process.cwd(), env.UPLOAD_DIR, 'cloudinary-mock', cleanPrefix);
  if (fs.existsSync(localDir)) {
    fs.rmSync(localDir, { recursive: true, force: true });
  }
};
