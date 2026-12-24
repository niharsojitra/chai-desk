import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { listPurchases, addPurchase, listWastage, addWastage } from '../controllers/stockLogController.js';

const router = Router();
// Owner & manager only — matches /api/stock permissions
router.use(auth('manager'));

router.get('/purchases', listPurchases);
router.post('/purchases', addPurchase);
router.get('/wastage', listWastage);
router.post('/wastage', addWastage);

export default router;
