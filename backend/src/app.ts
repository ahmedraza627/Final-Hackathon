import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import type { NextFunction, Request, Response } from 'express';
import { env } from './config/env.js';
import { isDbReady } from './config/db.js';
import { errorHandler } from './middleware/errorHandler.js';
import v1Router from './routes/v1/index.js';

function sanitizeValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }

  if (value && typeof value === 'object') {
    const sanitizedEntries = Object.entries(value as Record<string, unknown>)
      .filter(([key]) => !key.startsWith('$'))
      .map(([key, nestedValue]) => [key.replaceAll('.', ''), sanitizeValue(nestedValue)]);

    return Object.fromEntries(sanitizedEntries);
  }

  return value;
}

function mongoSanitizeCompatible(req: Request, _res: Response, next: NextFunction): void {
  req.body = sanitizeValue(req.body) as typeof req.body;
  req.params = sanitizeValue(req.params) as typeof req.params;
  next();
}

export function createApp() {
  const app = express();

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  app.use(
    cors({
      origin: env.CORS_ORIGINS.split(',').map((o) => o.trim()),
      credentials: true,
      methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    })
  );

  app.use(cookieParser());
  // PRD allows long request descriptions; cap payload to mitigate DoS (instruction pattern: bounded body)
  app.use(express.json({ limit: '64kb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(mongoSanitizeCompatible);

  if (env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
  }

  app.get('/health', (_req, res) => {
    res.status(200).json({ success: true, data: { status: 'ok' } });
  });

  app.get('/ready', (_req, res) => {
    if (isDbReady()) {
      res.status(200).json({ success: true, data: { ready: true } });
      return;
    }
    res.status(503).json({
      success: false,
      error: { code: 'SERVICE_UNAVAILABLE', message: 'Database not ready' },
    });
  });

  const globalLimiter = rateLimit({
    windowMs: 60_000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => req.path === '/health' || req.path === '/ready',
  });

  app.use('/api', globalLimiter);
  app.use('/api/v1', v1Router);

  app.use(errorHandler);

  return app;
}
