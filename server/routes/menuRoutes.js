import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { Item } from '../models/index.js';
import { getMenu } from '../controllers/menuController.js';
import { crud } from '../controllers/crudController.js';

const c = crud(Item), router = Router();
router.get('/', auth('manager', 'cashier'), getMenu);
router.post('/', auth('manager'), c.add);       // menu editor: manager and owner only
router.put('/:id', auth('manager'), c.edit);
router.delete('/:id', auth('manager'), c.remove);
export default router;
