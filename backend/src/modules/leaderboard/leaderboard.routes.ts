import { Router } from 'express';
import { requireAuth } from '../../middleware/requireAuth.js';
import { validate } from '../../middleware/validate.js';
import * as controller from './leaderboard.controller.js';
import { leaderboardQuerySchema } from './leaderboard.schema.js';

const router = Router();

router.get(
  '/',
  requireAuth,
  validate({ query: leaderboardQuerySchema }),
  controller.list
);

export default router;
