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

export const env = {
  PORT: parseInt(optional('PORT', '5000'), 10),
  NODE_ENV: optional('NODE_ENV', 'development'),

  MONGO_URI: required('MONGO_URI'),

  REDIS_HOST: optional('REDIS_HOST', 'localhost'),
  REDIS_PORT: parseInt(optional('REDIS_PORT', '6379'), 10),
  REDIS_PASSWORD: optional('REDIS_PASSWORD', ''),

  JWT_ACCESS_SECRET: required('JWT_ACCESS_SECRET'),
  JWT_REFRESH_SECRET: required('JWT_REFRESH_SECRET'),
  JWT_ACCESS_EXPIRES: optional('JWT_ACCESS_EXPIRES', '15m'),
  JWT_REFRESH_EXPIRES: optional('JWT_REFRESH_EXPIRES', '7d'),

  CLIENT_URL: optional('CLIENT_URL', 'http://localhost:5173'),

  EXTERNAL_GAME_API_KEY: optional('EXTERNAL_GAME_API_KEY'),
  EXTERNAL_GAME_API_URL: optional('EXTERNAL_GAME_API_URL', 'https://api.gamedistribution.com/merchant/5294b5e27e16c0db5e78f0f01deb7940'),

  UPLOAD_DIR: optional('UPLOAD_DIR', 'uploads'),
  MAX_FILE_SIZE: parseInt(optional('MAX_FILE_SIZE', '10485760'), 10),
  MAX_GAME_ZIP_SIZE: parseInt(optional('MAX_GAME_ZIP_SIZE', '524288000'), 10), // 500 MB

  R2_ACCOUNT_ID: optional('R2_ACCOUNT_ID', ''),
  R2_ACCESS_KEY_ID: optional('R2_ACCESS_KEY_ID', ''),
  R2_SECRET_ACCESS_KEY: optional('R2_SECRET_ACCESS_KEY', ''),
  R2_BUCKET_NAME: optional('R2_BUCKET_NAME', 'redence-arena-assets'),
  R2_PUBLIC_DOMAIN: optional('R2_PUBLIC_DOMAIN', ''),
};

