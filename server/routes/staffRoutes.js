import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import {
  listStaff,
  createStaff,
  updateStaff,
  deleteStaff,
  markAttendance,
  toggleSalaryPaid,
} from '../controllers/staffController.js';

const router = Router();
// Owner & manager only — matches previous /api/staff permissions
router.use(auth('manager'));

router.get('/', listStaff);
router.post('/', createStaff);
router.put('/:id', updateStaff);
router.delete('/:id', deleteStaff);
router.post('/:id/attendance', markAttendance);
router.patch('/:id/salary-paid', toggleSalaryPaid);

export default router;
