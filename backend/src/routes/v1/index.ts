import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import authRoutes from '../../modules/auth/auth.routes.js';
import userRoutes from '../../modules/users/user.routes.js';
import requestRoutes from '../../modules/requests/request.routes.js';
import notificationRoutes from '../../modules/notifications/notification.routes.js';
import leaderboardRoutes from '../../modules/leaderboard/leaderboard.routes.js';

const authLimiter = rateLimit({
  windowMs: 60_000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
});

const router = Router();

router.use('/auth', authLimiter, authRoutes);
router.use('/users', userRoutes);
router.use('/requests', requestRoutes);
router.use('/notifications', notificationRoutes);
router.use('/leaderboard', leaderboardRoutes);

export default router;
