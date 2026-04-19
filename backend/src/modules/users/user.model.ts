import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    skills: { type: [String], default: [] },
    interests: { type: [String], default: [] },
    communityRole: {
      type: String,
      enum: ['need_help', 'can_help', 'both'],
      default: 'both',
    },
    trustScore: { type: Number, default: 0 },
    points: { type: Number, default: 0 },
    badgeLevel: { type: Number, default: 0 },
    refreshTokenHash: { type: String, default: null },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export type UserDocument = InferSchemaType<typeof userSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const User = mongoose.model('User', userSchema);
