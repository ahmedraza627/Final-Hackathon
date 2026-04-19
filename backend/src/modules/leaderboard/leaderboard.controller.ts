import type { Request, Response } from 'express';
import * as leaderboardService from './leaderboard.service.js';

export async function list(req: Request, res: Response): Promise<void> {
  const q = req.query as unknown as { page: number; limit: number };
  const result = await leaderboardService.getLeaderboard(q.page, q.limit);
  res.json({
    success: true,
    data: result.data,
    pagination: result.pagination,
  });
}
