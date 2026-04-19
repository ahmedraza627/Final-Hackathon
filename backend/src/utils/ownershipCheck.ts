import { Model, Types } from 'mongoose';
import { AppError } from './AppError.js';

export async function assertOwnedByUser<T>(
  ModelClass: Model<T>,
  resourceId: string,
  userId: string,
  ownerField: string = 'userId'
): Promise<T> {
  const filter = {
    _id: new Types.ObjectId(resourceId),
    [ownerField]: new Types.ObjectId(userId),
  };
  const doc = await ModelClass.findOne(filter);
  if (!doc) {
    throw new AppError(404, 'NOT_FOUND', 'Resource not found');
  }
  return doc;
}
