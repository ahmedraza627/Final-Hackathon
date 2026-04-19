import { z } from 'zod';

export const patchMeBodySchema = z.object({
  name: z.string().min(1).max(120).optional(),
  skills: z.array(z.string().max(80)).max(50).optional(),
  interests: z.array(z.string().max(80)).max(50).optional(),
  communityRole: z.enum(['need_help', 'can_help', 'both']).optional(),
});
