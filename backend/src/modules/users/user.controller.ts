import type { Request, Response } from 'express';
import * as userService from './user.service.js';

export async function getMe(req: Request, res: Response): Promise<void> {
  const user = await userService.getUserById(req.user!._id.toString());
  res.json({ success: true, data: userService.toPublicUser(user) });
}

export async function patchMe(req: Request, res: Response): Promise<void> {
  const user = await userService.updateProfile(req.user!._id.toString(), req.body);
  res.json({ success: true, data: userService.toPublicUser(user) });
}
