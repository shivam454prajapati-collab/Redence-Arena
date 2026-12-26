import dotenv from 'dotenv';

dotenv.config();

const required = (key) => {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

const optional = (key, defaultValue = '') => process.env[key] || defaultValue;

const parseNumber = (key, defaultValue) => {
  const raw = optional(key, String(defaultValue));
  const parsed = Number.parseInt(raw, 10);
  if (Number.isNaN(parsed)) {
    throw new Error(`Invalid numeric environment variable: ${key}=${raw}`);
  }
  return parsed;
};

const parseBoolean = (key, defaultValue = false) => {
  const raw = optional(key, String(defaultValue)).toLowerCase();
  return raw === 'true' || raw === '1';
};

const NODE_ENV = optional('NODE_ENV', 'development');
const isProd = NODE_ENV === 'production';

const clientUrlRaw = optional('CLIENT_URL', 'http://localhost:5173');
const clientUrls = clientUrlRaw
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const JWT_ACCESS_SECRET = required('JWT_ACCESS_SECRET');
const JWT_REFRESH_SECRET = required('JWT_REFRESH_SECRET');

if (isProd) {
  const weakPatterns = ['change_this', 'your_super_secret', 'secret', 'dev'];
  const checkSecret = (name, secret) => {
    if (secret.length < 32) {
      throw new Error(`${name} must be at least 32 characters in production`);
    }
    const lower = secret.toLowerCase();
    if (weakPatterns.some((p) => lower.includes(p))) {
      throw new Error(`${name} appears to use a placeholder value in production`);
    }
  };
  checkSecret('JWT_ACCESS_SECRET', JWT_ACCESS_SECRET);
  checkSecret('JWT_REFRESH_SECRET', JWT_REFRESH_SECRET);
}

const allowedSameSite = ['strict', 'lax', 'none'];
const cookieSameSiteRaw = optional('COOKIE_SAMESITE', isProd ? 'strict' : 'lax').toLowerCase();
if (!allowedSameSite.includes(cookieSameSiteRaw)) {
  throw new Error(`Invalid COOKIE_SAMESITE value: ${cookieSameSiteRaw}`);
}

export const env = {
  PORT: parseNumber('PORT', 5000),
  NODE_ENV,
  isProd,

  TRUST_PROXY: parseNumber('TRUST_PROXY', isProd ? 1 : 0),
  FORCE_PUBLIC_DNS: parseBoolean('FORCE_PUBLIC_DNS', !isProd),

  MONGO_URI: required('MONGO_URI'),

  REDIS_URL: optional('REDIS_URL', ''),
  REDIS_HOST: optional('REDIS_HOST', 'localhost'),
  REDIS_PORT: parseNumber('REDIS_PORT', 6379),
  REDIS_PASSWORD: optional('REDIS_PASSWORD', ''),

  JWT_ACCESS_SECRET,
  JWT_REFRESH_SECRET,
  JWT_ACCESS_EXPIRES: optional('JWT_ACCESS_EXPIRES', '15m'),
  JWT_REFRESH_EXPIRES: optional('JWT_REFRESH_EXPIRES', '7d'),
  COOKIE_SAMESITE: cookieSameSiteRaw,
  COOKIE_SECURE: parseBoolean('COOKIE_SECURE', isProd),

  CLIENT_URL: clientUrls[0] || 'http://localhost:5173',
  CLIENT_URLS: clientUrls,

  EXTERNAL_GAME_API_KEY: optional('EXTERNAL_GAME_API_KEY'),
  EXTERNAL_GAME_API_URL: optional('EXTERNAL_GAME_API_URL', 'https://api.gamedistribution.com/merchant/5294b5e27e16c0db5e78f0f01deb7940'),

  UPLOAD_DIR: optional('UPLOAD_DIR', 'uploads'),
  MAX_FILE_SIZE: parseNumber('MAX_FILE_SIZE', 10485760),
  MAX_GAME_ZIP_SIZE: parseNumber('MAX_GAME_ZIP_SIZE', 524288000), // 500 MB
  MAX_ZIP_ENTRIES: parseNumber('MAX_ZIP_ENTRIES', 5000),
  MAX_ZIP_UNCOMPRESSED_SIZE: parseNumber('MAX_ZIP_UNCOMPRESSED_SIZE', 1073741824), // 1 GB

  R2_ACCOUNT_ID: optional('R2_ACCOUNT_ID', ''),
  R2_ACCESS_KEY_ID: optional('R2_ACCESS_KEY_ID', ''),
  R2_SECRET_ACCESS_KEY: optional('R2_SECRET_ACCESS_KEY', ''),
  R2_BUCKET_NAME: optional('R2_BUCKET_NAME', 'redence-arena-assets'),
  R2_PUBLIC_DOMAIN: optional('R2_PUBLIC_DOMAIN', ''),
};

