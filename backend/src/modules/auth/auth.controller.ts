import type { Request, Response } from 'express';
import { env } from '../../config/env.js';
import { verifyRefreshToken } from '../../utils/jwt.js';
import * as authService from './auth.service.js';

const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

export async function register(req: Request, res: Response): Promise<void> {
  const { accessToken, refreshToken } = await authService.registerUser(req.body);
  res.cookie(env.COOKIE_NAME_REFRESH, refreshToken, REFRESH_COOKIE_OPTIONS);
  res.status(201).json({
    success: true,
    data: { accessToken },
  });
}

export async function login(req: Request, res: Response): Promise<void> {
  const { accessToken, refreshToken } = await authService.loginUser(
    req.body.email,
    req.body.password
  );
  res.cookie(env.COOKIE_NAME_REFRESH, refreshToken, REFRESH_COOKIE_OPTIONS);
  res.json({
    success: true,
    data: { accessToken },
  });
}

export async function refresh(req: Request, res: Response): Promise<void> {
  const token = req.cookies?.[env.COOKIE_NAME_REFRESH] as string | undefined;
  const { accessToken, refreshToken } = await authService.refreshSession(token);
  res.cookie(env.COOKIE_NAME_REFRESH, refreshToken, REFRESH_COOKIE_OPTIONS);
  res.json({
    success: true,
    data: { accessToken },
  });
}

export async function logout(req: Request, res: Response): Promise<void> {
  const refreshCookie = req.cookies?.[env.COOKIE_NAME_REFRESH] as string | undefined;
  if (refreshCookie) {
    try {
      const payload = verifyRefreshToken(refreshCookie);
      await authService.logoutUser(payload.sub);
    } catch {
      // still clear cookie
    }
  } else if (req.user) {
    await authService.logoutUser(req.user._id.toString());
  }
  res.clearCookie(env.COOKIE_NAME_REFRESH, {
    path: '/',
    httpOnly: true,
    sameSite: 'strict',
    secure: env.NODE_ENV === 'production',
  });
  res.json({ success: true, data: { message: 'Logged out' } });
}
