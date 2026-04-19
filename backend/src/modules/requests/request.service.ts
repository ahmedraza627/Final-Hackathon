import mongoose, { Types } from 'mongoose';
import { HelpRequest } from './helpRequest.model.js';
import { User } from '../users/user.model.js';
import { Notification } from '../notifications/notification.model.js';
import { classifyRequestDescription } from './requestClassification.service.js';
import { AppError } from '../../utils/AppError.js';
import type { CommunityRole } from '../../middleware/roleGuard.js';
import { computeBadgeLevel, pointsForSolve, trustForSolve } from '../leaderboard/trust.service.js';

function toRequestDto(doc: {
  _id: Types.ObjectId;
  title: string;
  description: string;
  category: string;
  tags: string[];
  urgency: string;
  status: string;
  creator: Types.ObjectId | { _id: Types.ObjectId; name: string };
  helper: Types.ObjectId | { _id: Types.ObjectId; name: string } | null;
  createdAt?: Date;
  updatedAt?: Date;
}) {
  const creatorId =
    doc.creator instanceof Types.ObjectId
      ? doc.creator.toString()
      : doc.creator._id.toString();
  const creatorName =
    doc.creator instanceof Types.ObjectId ? undefined : doc.creator.name;
  let helperId: string | null = null;
  let helperName: string | undefined;
  if (doc.helper) {
    if (doc.helper instanceof Types.ObjectId) {
      helperId = doc.helper.toString();
    } else {
      helperId = doc.helper._id.toString();
      helperName = doc.helper.name;
    }
  }
  return {
    _id: doc._id.toString(),
    title: doc.title,
    description: doc.description,
    category: doc.category,
    tags: doc.tags,
    urgency: doc.urgency,
    status: doc.status,
    creator: creatorId,
    ...(creatorName !== undefined && { creatorName }),
    helper: helperId,
    ...(helperName !== undefined && { helperName }),
    ...(doc.createdAt && { createdAt: doc.createdAt.toISOString() }),
    ...(doc.updatedAt && { updatedAt: doc.updatedAt.toISOString() }),
  };
}

export async function createRequest(userId: string, title: string, description: string) {
  const classified = classifyRequestDescription(description);
  const doc = await HelpRequest.create({
    title,
    description,
    category: classified.category,
    tags: classified.tags,
    urgency: classified.urgency,
    status: 'open',
    creator: new Types.ObjectId(userId),
  });
  const populated = await HelpRequest.findById(doc._id)
    .populate('creator', 'name')
    .populate('helper', 'name')
    .lean();
  return toRequestDto(populated as Parameters<typeof toRequestDto>[0]);
}

export async function listRequests(params: {
  page: number;
  limit: number;
  status?: 'open' | 'in_progress' | 'solved';
  category?: string;
}) {
  const filter: Record<string, unknown> = { isDeleted: false };
  if (params.status) filter.status = params.status;
  if (params.category) filter.category = params.category;

  const skip = (params.page - 1) * params.limit;
  const [items, total] = await Promise.all([
    HelpRequest.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(params.limit)
      .populate('creator', 'name')
      .populate('helper', 'name')
      .lean(),
    HelpRequest.countDocuments(filter),
  ]);

  return {
    data: items.map((d) => toRequestDto(d as Parameters<typeof toRequestDto>[0])),
    pagination: {
      total,
      page: params.page,
      limit: params.limit,
      totalPages: Math.ceil(total / params.limit) || 1,
    },
  };
}

export async function getRequestById(id: string) {
  const doc = await HelpRequest.findOne({ _id: id, isDeleted: false })
    .populate('creator', 'name')
    .populate('helper', 'name')
    .lean();
  if (!doc) {
    throw new AppError(404, 'NOT_FOUND', 'Resource not found');
  }
  return toRequestDto(doc as Parameters<typeof toRequestDto>[0]);
}

export async function updateRequest(
  id: string,
  userId: string,
  _communityRole: CommunityRole,
  body: { title?: string; description?: string; status?: 'open' | 'solved' }
) {
  const req = await HelpRequest.findOne({ _id: id, isDeleted: false });
  if (!req) {
    throw new AppError(404, 'NOT_FOUND', 'Resource not found');
  }

  const uid = new Types.ObjectId(userId);
  const isCreator = req.creator.equals(uid);
  const isHelper = req.helper?.equals(uid) ?? false;

  if (body.status === 'solved') {
    if (!isHelper) {
      throw new AppError(404, 'NOT_FOUND', 'Resource not found');
    }
    if (req.status !== 'in_progress' || !req.helper) {
      throw new AppError(400, 'INVALID_REQUEST', 'Request must be in progress with a helper');
    }
    await markSolvedWithRewards(req._id.toString());
    const populated = await HelpRequest.findById(req._id)
      .populate('creator', 'name')
      .populate('helper', 'name')
      .lean();
    return toRequestDto(populated as Parameters<typeof toRequestDto>[0]);
  }

  if (body.status === 'open') {
    if (!isCreator) {
      throw new AppError(404, 'NOT_FOUND', 'Resource not found');
    }
    if (req.status !== 'in_progress') {
      throw new AppError(400, 'INVALID_REQUEST', 'Invalid status transition');
    }
    req.status = 'open';
    req.helper = null;
    await req.save();
    const populated = await HelpRequest.findById(req._id)
      .populate('creator', 'name')
      .populate('helper', 'name')
      .lean();
    return toRequestDto(populated as Parameters<typeof toRequestDto>[0]);
  }

  if (body.title !== undefined || body.description !== undefined) {
    if (!isCreator) {
      throw new AppError(404, 'NOT_FOUND', 'Resource not found');
    }
    if (req.status !== 'open') {
      throw new AppError(400, 'INVALID_REQUEST', 'Only open requests can be edited this way');
    }
    if (body.title !== undefined) req.title = body.title;
    if (body.description !== undefined) {
      req.description = body.description;
      const classified = classifyRequestDescription(req.description);
      req.category = classified.category;
      req.tags = classified.tags;
      req.urgency = classified.urgency;
    }
    await req.save();
  }

  const populated = await HelpRequest.findById(req._id)
    .populate('creator', 'name')
    .populate('helper', 'name')
    .lean();
  return toRequestDto(populated as Parameters<typeof toRequestDto>[0]);
}

async function markSolvedWithRewards(requestId: string) {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const hr = await HelpRequest.findById(requestId).session(session);
    if (!hr || hr.isDeleted) {
      throw new AppError(404, 'NOT_FOUND', 'Resource not found');
    }
    if (hr.status !== 'in_progress' || !hr.helper) {
      throw new AppError(400, 'INVALID_REQUEST', 'Request must be in progress with a helper');
    }

    const helperId = hr.helper as Types.ObjectId;
    const creatorId = hr.creator as Types.ObjectId;

    hr.status = 'solved';
    await hr.save({ session });

    const points = pointsForSolve();
    const trust = trustForSolve();
    const helper = await User.findById(helperId).session(session);
    if (!helper) {
      throw new AppError(404, 'NOT_FOUND', 'Resource not found');
    }
    const newPoints = helper.points + points;
    const newTrust = helper.trustScore + trust;
    const badgeLevel = computeBadgeLevel(newPoints);
    await User.findByIdAndUpdate(
      helperId,
      {
        $set: {
          points: newPoints,
          trustScore: newTrust,
          badgeLevel,
        },
      },
      { session }
    );

    await Notification.create(
      [
        {
          recipient: creatorId,
          message: `Your request "${hr.title}" was marked solved.`,
          type: 'request_solved',
          isRead: false,
        },
      ],
      { session }
    );

    await session.commitTransaction();
  } catch (e) {
    await session.abortTransaction();
    throw e;
  } finally {
    session.endSession();
  }
}

export async function deleteRequest(id: string, userId: string) {
  const req = await HelpRequest.findOne({ _id: id, isDeleted: false });
  if (!req) {
    throw new AppError(404, 'NOT_FOUND', 'Resource not found');
  }
  if (!req.creator.equals(new Types.ObjectId(userId))) {
    throw new AppError(404, 'NOT_FOUND', 'Resource not found');
  }
  if (req.status !== 'open') {
    throw new AppError(400, 'INVALID_REQUEST', 'Only open requests can be deleted');
  }
  req.isDeleted = true;
  req.deletedAt = new Date();
  await req.save();
}

export async function acceptRequest(requestId: string, userId: string, communityRole: CommunityRole) {
  if (communityRole === 'need_help') {
    throw new AppError(404, 'NOT_FOUND', 'Resource not found');
  }
  const uid = new Types.ObjectId(userId);
  const req = await HelpRequest.findOne({ _id: requestId, isDeleted: false });
  if (!req) {
    throw new AppError(404, 'NOT_FOUND', 'Resource not found');
  }
  if (req.creator.equals(uid)) {
    throw new AppError(400, 'INVALID_REQUEST', 'Cannot accept your own request');
  }
  if (req.status !== 'open' || req.helper) {
    throw new AppError(400, 'INVALID_REQUEST', 'Request is not available to accept');
  }

  req.helper = uid;
  req.status = 'in_progress';
  await req.save();

  const helper = await User.findById(uid).lean();
  await Notification.create({
    recipient: req.creator,
    message: `${helper?.name ?? 'A helper'} is helping with your request "${req.title}".`,
    type: 'request_accepted',
    isRead: false,
  });

  const populated = await HelpRequest.findById(req._id)
    .populate('creator', 'name')
    .populate('helper', 'name')
    .lean();

  return toRequestDto(populated as Parameters<typeof toRequestDto>[0]);
}
