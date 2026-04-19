import { Types } from 'mongoose';
import { Notification } from './notification.model.js';
import { AppError } from '../../utils/AppError.js';

function toDto(doc: {
  _id: Types.ObjectId;
  message: string;
  type: string;
  isRead: boolean;
  createdAt?: Date;
}) {
  return {
    _id: doc._id.toString(),
    message: doc.message,
    type: doc.type,
    isRead: doc.isRead,
    ...(doc.createdAt && { createdAt: doc.createdAt.toISOString() }),
  };
}

export async function listNotifications(userId: string, page: number, limit: number) {
  const filter = { recipient: new Types.ObjectId(userId) };
  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Notification.countDocuments(filter),
  ]);
  return {
    data: items.map((i) => toDto(i as Parameters<typeof toDto>[0])),
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

export async function markNotificationRead(userId: string, notificationId: string) {
  const updated = await Notification.findOneAndUpdate(
    {
      _id: new Types.ObjectId(notificationId),
      recipient: new Types.ObjectId(userId),
    },
    { $set: { isRead: true } },
    { new: true }
  ).lean();
  if (!updated) {
    throw new AppError(404, 'NOT_FOUND', 'Resource not found');
  }
  return toDto(updated as Parameters<typeof toDto>[0]);
}

export async function markAllRead(userId: string) {
  await Notification.updateMany(
    { recipient: new Types.ObjectId(userId), isRead: false },
    { $set: { isRead: true } }
  );
  return { updated: true };
}
