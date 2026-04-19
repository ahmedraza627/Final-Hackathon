import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { optionalAuth } from '../../middleware/optionalAuth.js';
import * as controller from './auth.controller.js';
import { loginBodySchema, registerBodySchema } from './auth.schema.js';

const router = Router();

router.post('/register', validate({ body: registerBodySchema }), controller.register);
router.post('/login', validate({ body: loginBodySchema }), controller.login);
router.post('/refresh', controller.refresh);
router.post('/logout', optionalAuth, controller.logout);

export default router;
