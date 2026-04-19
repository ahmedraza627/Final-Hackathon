import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const helpRequestSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: { type: String, required: true, trim: true },
    tags: { type: [String], default: [] },
    urgency: {
      type: String,
      enum: ['low', 'medium', 'high'],
      required: true,
    },
    status: {
      type: String,
      enum: ['open', 'in_progress', 'solved'],
      default: 'open',
    },
    creator: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    helper: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

helpRequestSchema.index({ status: 1, category: 1 });
helpRequestSchema.index({ title: 'text', description: 'text' });

export type HelpRequestDocument = InferSchemaType<typeof helpRequestSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const HelpRequest = mongoose.model('HelpRequest', helpRequestSchema);
