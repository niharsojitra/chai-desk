import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { getMonthlyReport, exportMonthlyReportCsv } from '../controllers/reportController.js';

const router = Router();
// Owner only
router.use(auth('owner'));

router.get('/', getMonthlyReport);
router.get('/export', exportMonthlyReportCsv);

export default router;
