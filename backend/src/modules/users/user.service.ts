import { Types } from 'mongoose';
import { User } from './user.model.js';
import { AppError } from '../../utils/AppError.js';

export function toPublicUser(doc: {
  _id: Types.ObjectId;
  name: string;
  email: string;
  skills: string[];
  interests: string[];
  communityRole: string;
  trustScore: number;
  points: number;
  badgeLevel: number;
  createdAt?: Date;
  updatedAt?: Date;
}) {
  return {
    _id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    skills: doc.skills,
    interests: doc.interests,
    communityRole: doc.communityRole,
    trustScore: doc.trustScore,
    points: doc.points,
    badgeLevel: doc.badgeLevel,
    ...(doc.createdAt && { createdAt: doc.createdAt.toISOString() }),
    ...(doc.updatedAt && { updatedAt: doc.updatedAt.toISOString() }),
  };
}

export async function getUserById(userId: string) {
  const user = await User.findOne({
    _id: new Types.ObjectId(userId),
    isDeleted: false,
  }).lean();
  if (!user) {
    throw new AppError(404, 'NOT_FOUND', 'User not found');
  }
  return user;
}

export async function updateProfile(
  userId: string,
  patch: {
    name?: string;
    skills?: string[];
    interests?: string[];
    communityRole?: 'need_help' | 'can_help' | 'both';
  }
) {
  const user = await User.findOneAndUpdate(
    { _id: new Types.ObjectId(userId), isDeleted: false },
    { $set: patch },
    { new: true }
  ).lean();
  if (!user) {
    throw new AppError(404, 'NOT_FOUND', 'User not found');
  }
  return user;
}
