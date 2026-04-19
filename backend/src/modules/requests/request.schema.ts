import { z } from 'zod';

export const createRequestBodySchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().min(1).max(12000),
});

export const patchRequestBodySchema = z
  .object({
    title: z.string().min(1).max(200).optional(),
    description: z.string().min(1).max(12000).optional(),
    status: z.enum(['open', 'solved']).optional(),
  })
  .strict();

export const listRequestsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(['open', 'in_progress', 'solved']).optional(),
  category: z.string().max(64).optional(),
});

export const idParamSchema = z.object({
  id: z.string().regex(/^[a-fA-F0-9]{24}$/, 'Invalid id'),
});
