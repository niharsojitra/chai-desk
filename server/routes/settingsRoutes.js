import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { getSettings, updateSettings } from '../controllers/settingsController.js';

const router = Router();
// Any logged-in user can read GST% for billing; only the owner can change it
router.get('/', auth(), getSettings);
router.put('/', auth('owner'), updateSettings);

export default router;
