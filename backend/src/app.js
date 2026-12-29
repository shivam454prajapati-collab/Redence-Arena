import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';

import { env } from './config/env.js';
import { isDBReady } from './config/db.js';
import { isRedisReady } from './config/redis.js';
import { rateLimiter } from './middleware/rateLimiter.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

import authRoutes from './routes/authRoutes.js';
import gameRoutes from './routes/gameRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import favoriteRoutes from './routes/favoriteRoutes.js';
import searchRoutes from './routes/searchRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import developerRoutes from './routes/developerRoutes.js';
import commentRoutes from './routes/commentRoutes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();

// Trust reverse proxy headers (Render, Railway, Nginx, Cloudflare)
app.set('trust proxy', env.TRUST_PROXY);
app.disable('x-powered-by');

// ── Security ──────────────────────────────────────────────
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      frameSrc: ["'self'", 'https:'],  // Allow HTTPS iframes for games
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https:', 'blob:'],
      connectSrc: ["'self'", ...env.CLIENT_URLS],
    },
  },
  crossOriginEmbedderPolicy: false,
}));

app.use(cors({
  origin: (origin, callback) => {
    // Allow non-browser requests (health checks, server-to-server, curl)
    if (!origin) return callback(null, true);
    const normalized = origin.replace(/\/+$/, '');
    if (env.CLIENT_URLS.includes(normalized)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(mongoSanitize());

// ── Middleware ──────────────────────────────────────────────
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

app.use(morgan(env.isProd ? 'combined' : 'dev'));

// Block direct public access to temporary staging uploads
app.use('/uploads/temp', (req, res) => {
  res.status(403).json({ success: false, message: 'Forbidden' });
});

// Serve public uploaded assets
app.use('/uploads', express.static(path.join(__dirname, '..', env.UPLOAD_DIR), {
  dotfiles: 'ignore',
  maxAge: env.isProd ? '7d' : 0,
  fallthrough: true,
}));

// ── Rate Limiting ──────────────────────────────────────────────
app.use('/api/', rateLimiter);

// ── Routes ──────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/games', gameRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/developer', developerRoutes);
app.use('/api/comments', commentRoutes);

// ── Health check ──────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  const dbReady = isDBReady();
  const redisReady = isRedisReady();
  const status = dbReady ? 200 : 503;

  res.status(status).json({
    success: dbReady,
    message: dbReady ? 'Redence Arena API is running' : 'Database unavailable',
    uptime: Math.floor(process.uptime()),
    services: {
      mongodb: dbReady ? 'up' : 'down',
      redis: redisReady ? 'up' : 'degraded',
    },
    timestamp: new Date().toISOString(),
  });
});

// ── Error Handling ──────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

export default app;
