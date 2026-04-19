import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { Types } from 'mongoose';
import { User } from '../users/user.model.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../../utils/jwt.js';
import { AppError } from '../../utils/AppError.js';
import type { CommunityRole } from '../../middleware/roleGuard.js';

const BCRYPT_COST = 12;

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
  communityRole?: CommunityRole;
}): Promise<{ accessToken: string; refreshToken: string }> {
  const existing = await User.findOne({ email: input.email.toLowerCase(), isDeleted: false });
  if (existing) {
    throw new AppError(409, 'CONFLICT', 'Email already registered');
  }
  const passwordHash = await bcrypt.hash(input.password, BCRYPT_COST);
  const user = await User.create({
    name: input.name,
    email: input.email.toLowerCase(),
    passwordHash,
    communityRole: input.communityRole ?? 'both',
  });
  return issueTokensForUser(user);
}

export async function loginUser(
  email: string,
  password: string
): Promise<{ accessToken: string; refreshToken: string }> {
  const user = await User.findOne({ email: email.toLowerCase(), isDeleted: false });
  if (!user) {
    throw new AppError(401, 'UNAUTHORIZED', 'Invalid email or password');
  }
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    throw new AppError(401, 'UNAUTHORIZED', 'Invalid email or password');
  }
  return issueTokensForUser(user);
}

async function issueTokensForUser(user: {
  _id: Types.ObjectId;
  email: string;
  name: string;
  communityRole: CommunityRole;
}): Promise<{ accessToken: string; refreshToken: string }> {
  const jti = crypto.randomBytes(32).toString('hex');
  const refreshTokenHash = await bcrypt.hash(jti, BCRYPT_COST);
  await User.updateOne(
    { _id: user._id },
    { $set: { refreshTokenHash } }
  );
  const accessToken = signAccessToken({
    sub: user._id.toString(),
    email: user.email,
    name: user.name,
    communityRole: user.communityRole,
  });
  const refreshToken = signRefreshToken({ sub: user._id.toString(), jti });
  return { accessToken, refreshToken };
}

export async function refreshSession(refreshTokenCookie: string | undefined): Promise<{
  accessToken: string;
  refreshToken: string;
}> {
  if (!refreshTokenCookie) {
    throw new AppError(401, 'UNAUTHORIZED', 'No refresh token');
  }
  let payload: { sub: string; jti: string };
  try {
    payload = verifyRefreshToken(refreshTokenCookie);
  } catch {
    throw new AppError(401, 'REFRESH_TOKEN_INVALID', 'Refresh token invalid');
  }
  const user = await User.findOne({
    _id: new Types.ObjectId(payload.sub),
    isDeleted: false,
  });
  if (!user || !user.refreshTokenHash) {
    throw new AppError(401, 'REFRESH_TOKEN_INVALID', 'Refresh token invalid');
  }
  const jtiMatches = await bcrypt.compare(payload.jti, user.refreshTokenHash);
  if (!jtiMatches) {
    await User.updateOne({ _id: user._id }, { $set: { refreshTokenHash: null } });
    throw new AppError(401, 'REFRESH_TOKEN_INVALID', 'Refresh token reuse detected');
  }
  return issueTokensForUser(user);
}

export async function logoutUser(userId: string): Promise<void> {
  await User.updateOne(
    { _id: new Types.ObjectId(userId) },
    { $set: { refreshTokenHash: null } }
  );
}
