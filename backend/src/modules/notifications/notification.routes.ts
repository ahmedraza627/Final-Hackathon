import { Router } from 'express';
import { requireAuth } from '../../middleware/requireAuth.js';
import { validate } from '../../middleware/validate.js';
import * as controller from './notification.controller.js';
import {
  listNotificationsQuerySchema,
  notificationIdParamSchema,
} from './notification.schema.js';

const router = Router();

router.get(
  '/',
  requireAuth,
  validate({ query: listNotificationsQuerySchema }),
  controller.list
);
router.patch('/read-all', requireAuth, controller.markAllReadHandler);
router.patch(
  '/:id/read',
  requireAuth,
  validate({ params: notificationIdParamSchema }),
  controller.markRead
);

export default router;
