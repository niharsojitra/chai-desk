import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { getPublicMenu, createPublicOrder } from '../controllers/publicController.js';

// Rate-limit public ordering per IP because customers do not log in
const publicOrderLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many orders from this device. Please try again in a few minutes.' },
});

const router = Router();
router.get('/menu', getPublicMenu);
router.post('/orders', publicOrderLimiter, createPublicOrder);

export default router;
