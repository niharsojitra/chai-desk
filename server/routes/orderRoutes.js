import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { listOrders, orderHistory, closing, createOrder, cancelOrder, setStatus, payOrder } from '../controllers/orderController.js';

const router = Router();
router.get('/', auth('manager', 'cashier', 'kitchen'), listOrders);
router.get('/history', auth('manager'), orderHistory);
router.get('/closing', auth('manager', 'cashier'), closing);
router.post('/', auth('manager', 'cashier'), createOrder);
router.patch('/:id/cancel', auth('manager', 'cashier'), cancelOrder);
router.patch('/:id/status', auth('manager', 'kitchen'), setStatus);
router.patch('/:id/pay', auth('cashier'), payOrder);
export default router;
