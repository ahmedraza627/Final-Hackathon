import { Router } from 'express';
import { requireAuth } from '../../middleware/requireAuth.js';
import { roleGuard } from '../../middleware/roleGuard.js';
import { validate } from '../../middleware/validate.js';
import * as controller from './request.controller.js';
import {
  createRequestBodySchema,
  idParamSchema,
  listRequestsQuerySchema,
  patchRequestBodySchema,
} from './request.schema.js';

const router = Router();

router.post(
  '/',
  requireAuth,
  validate({ body: createRequestBodySchema }),
  controller.create
);
router.get(
  '/',
  requireAuth,
  validate({ query: listRequestsQuerySchema }),
  controller.list
);
router.get(
  '/:id',
  requireAuth,
  validate({ params: idParamSchema }),
  controller.getById
);
router.patch(
  '/:id',
  requireAuth,
  validate({ params: idParamSchema, body: patchRequestBodySchema }),
  controller.update
);
router.delete(
  '/:id',
  requireAuth,
  validate({ params: idParamSchema }),
  controller.remove
);
router.post(
  '/:id/accept',
  requireAuth,
  roleGuard('can_help', 'both'),
  validate({ params: idParamSchema }),
  controller.accept
);

export default router;
