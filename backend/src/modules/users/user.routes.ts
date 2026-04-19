import { Router } from 'express';
import { requireAuth } from '../../middleware/requireAuth.js';
import { validate } from '../../middleware/validate.js';
import * as controller from './user.controller.js';
import { patchMeBodySchema } from './user.schema.js';

const router = Router();

router.get('/me', requireAuth, controller.getMe);
router.patch('/me', requireAuth, validate({ body: patchMeBodySchema }), controller.patchMe);

export default router;
