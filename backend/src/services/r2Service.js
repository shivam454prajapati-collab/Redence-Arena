import { S3Client, PutObjectCommand, DeleteObjectsCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';
import fs from 'fs';
import path from 'path';
import mime from 'mime-types'; // fallback mime detection if needed
import { env } from '../config/env.js';

const isR2Configured = Boolean(
  env.R2_ACCOUNT_ID && env.R2_ACCESS_KEY_ID && env.R2_SECRET_ACCESS_KEY
);

let s3Client = null;

if (isR2Configured) {
  s3Client = new S3Client({
    region: 'auto',
    endpoint: `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: env.R2_ACCESS_KEY_ID,
      secretAccessKey: env.R2_SECRET_ACCESS_KEY,
    },
  });
  console.log('☁️ Cloudflare R2 Storage Service initialized');
} else {
  console.log('ℹ️ Cloudflare R2 credentials not provided. Using local mock storage at /uploads/r2-mock');
}

/**
 * Get public CDN URL for an R2 object key
 */
export const getPublicUrl = (key) => {
  const cleanKey = key.startsWith('/') ? key.slice(1) : key;
  if (env.R2_PUBLIC_DOMAIN) {
    const domain = env.R2_PUBLIC_DOMAIN.endsWith('/')
      ? env.R2_PUBLIC_DOMAIN.slice(0, -1)
      : env.R2_PUBLIC_DOMAIN;
    return `${domain}/${cleanKey}`;
  }
  // Local fallback URL served statically by backend Express app
  const serverUrl = `http://localhost:${env.PORT}`;
  return `${serverUrl}/uploads/r2-mock/${cleanKey}`;
};

/**
 * Upload a single buffer to R2 (or local mock fallback)
 */
export const uploadBufferToR2 = async (key, buffer, contentType = 'application/octet-stream') => {
  const cleanKey = key.startsWith('/') ? key.slice(1) : key;

  if (isR2Configured && s3Client) {
    const command = new PutObjectCommand({
      Bucket: env.R2_BUCKET_NAME,
      Key: cleanKey,
      Body: buffer,
      ContentType: contentType,
    });
    await s3Client.send(command);
  } else {
    // Save locally under uploads/r2-mock/
    const localPath = path.join(process.cwd(), env.UPLOAD_DIR, 'r2-mock', cleanKey);
    fs.mkdirSync(path.dirname(localPath), { recursive: true });
    fs.writeFileSync(localPath, buffer);
  }

  return getPublicUrl(cleanKey);
};

/**
 * Upload a file from disk to R2
 */
export const uploadFileToR2 = async (key, filePath, contentType) => {
  const buffer = fs.readFileSync(filePath);
  const detectedContentType = contentType || mime.lookup(filePath) || 'application/octet-stream';
  return uploadBufferToR2(key, buffer, detectedContentType);
};

/**
 * Recursively upload a local directory to Cloudflare R2 under a specified prefix
 */
export const uploadFolderToR2 = async (localFolderPath, r2Prefix) => {
  const cleanPrefix = r2Prefix.endsWith('/') ? r2Prefix : `${r2Prefix}/`;
  const uploadedUrls = [];

  const walkAndUpload = async (dirPath, relativeDir = '') => {
    const items = fs.readdirSync(dirPath, { withFileTypes: true });

    for (const item of items) {
      const fullPath = path.join(dirPath, item.name);
      const relativePath = path.join(relativeDir, item.name).replace(/\\/g, '/');

      if (item.isDirectory()) {
        await walkAndUpload(fullPath, relativePath);
      } else if (item.isFile()) {
        const key = `${cleanPrefix}${relativePath}`;
        const contentType = mime.lookup(fullPath) || getFallbackMimeType(item.name);
        const url = await uploadFileToR2(key, fullPath, contentType);
        uploadedUrls.push({ key, url });
      }
    }
  };

  await walkAndUpload(localFolderPath);
  return uploadedUrls;
};

/**
 * Delete all R2 objects starting with a prefix
 */
export const deletePrefixFromR2 = async (r2Prefix) => {
  const cleanPrefix = r2Prefix.endsWith('/') ? r2Prefix : `${r2Prefix}/`;

  if (isR2Configured && s3Client) {
    try {
      const listCommand = new ListObjectsV2Command({
        Bucket: env.R2_BUCKET_NAME,
        Prefix: cleanPrefix,
      });
      const listResponse = await s3Client.send(listCommand);

      if (listResponse.Contents && listResponse.Contents.length > 0) {
        const deleteCommand = new DeleteObjectsCommand({
          Bucket: env.R2_BUCKET_NAME,
          Delete: {
            Objects: listResponse.Contents.map((obj) => ({ Key: obj.Key })),
          },
        });
        await s3Client.send(deleteCommand);
      }
    } catch (err) {
      console.error(`Error deleting prefix ${r2Prefix} from R2:`, err.message);
    }
  } else {
    // Delete local mock directory
    const localDir = path.join(process.cwd(), env.UPLOAD_DIR, 'r2-mock', cleanPrefix);
    if (fs.existsSync(localDir)) {
      fs.rmSync(localDir, { recursive: true, force: true });
    }
  }
};

/**
 * Helper to determine MIME type for standard web assets
 */
function getFallbackMimeType(filename) {
  const ext = path.extname(filename).toLowerCase();
  switch (ext) {
    case '.html':
    case '.htm':
      return 'text/html';
    case '.js':
    case '.mjs':
      return 'application/javascript';
    case '.css':
      return 'text/css';
    case '.json':
      return 'application/json';
    case '.png':
      return 'image/png';
    case '.jpg':
    case '.jpeg':
      return 'image/jpeg';
    case '.webp':
      return 'image/webp';
    case '.gif':
      return 'image/gif';
    case '.svg':
      return 'image/svg+xml';
    case '.wasm':
      return 'application/wasm';
    case '.data':
    case '.unityweb':
      return 'application/octet-stream';
    default:
      return 'application/octet-stream';
  }
}
