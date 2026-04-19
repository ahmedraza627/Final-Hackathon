import type { Request, Response } from 'express';
import * as notificationService from './notification.service.js';

export async function list(req: Request, res: Response): Promise<void> {
  const q = req.query as unknown as { page: number; limit: number };
  const result = await notificationService.listNotifications(
    req.user!._id.toString(),
    q.page,
    q.limit
  );
  res.json({
    success: true,
    data: result.data,
    pagination: result.pagination,
  });
}

export async function markRead(req: Request, res: Response): Promise<void> {
  const data = await notificationService.markNotificationRead(
    req.user!._id.toString(),
    String(req.params.id)
  );
  res.json({ success: true, data });
}

export async function markAllReadHandler(req: Request, res: Response): Promise<void> {
  const data = await notificationService.markAllRead(req.user!._id.toString());
  res.json({ success: true, data });
}
