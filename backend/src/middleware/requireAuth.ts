import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { Types } from 'mongoose';
import { verifyAccessToken } from '../utils/jwt.js';
import { AppError } from '../utils/AppError.js';

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    next(new AppError(401, 'UNAUTHORIZED', 'No access token provided'));
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  if (!token) {
    next(new AppError(401, 'UNAUTHORIZED', 'No access token provided'));
    return;
  }
  try {
    const payload = verifyAccessToken(token);
    req.user = {
      _id: new Types.ObjectId(payload.sub),
      email: payload.email,
      name: payload.name,
      communityRole: payload.communityRole,
    };
    next();
  } catch (e) {
    if (e instanceof jwt.TokenExpiredError) {
      next(new AppError(401, 'TOKEN_EXPIRED', 'Access token expired'));
      return;
    }
    next(new AppError(401, 'TOKEN_INVALID', 'Access token invalid or expired'));
  }
}
