import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/AppError.js';

export type CommunityRole = 'need_help' | 'can_help' | 'both';

export function roleGuard(...allowed: CommunityRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError(401, 'UNAUTHORIZED', 'Not authenticated'));
      return;
    }
    const role = req.user.communityRole;
    if (!allowed.includes(role)) {
      next(new AppError(403, 'FORBIDDEN', 'Insufficient permissions'));
      return;
    }
    next();
  };
}
