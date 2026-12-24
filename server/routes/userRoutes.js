import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { listUsers, createUser, changePassword, deleteUser } from '../controllers/userController.js';

const router = Router();
// Owner-only: enforce permissions on the server, not just by hiding UI tabs
router.use(auth('owner'));

router.get('/', listUsers);
router.post('/', createUser);
router.put('/:id/password', changePassword);
router.delete('/:id', deleteUser);

export default router;
