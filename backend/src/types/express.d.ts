import type { Types } from 'mongoose';

declare global {
  namespace Express {
    interface UserPayload {
      _id: Types.ObjectId;
      email: string;
      name: string;
      communityRole: 'need_help' | 'can_help' | 'both';
    }

    interface Request {
      user?: UserPayload;
    }
  }
}

export {};
