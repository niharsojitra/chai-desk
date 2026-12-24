import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { crud } from '../controllers/crudController.js';

export default function crudRoutes(Model) {
  const c = crud(Model), router = Router();
  router.use(auth('manager'));
  router.get('/', c.list);
  router.post('/', c.add);
  router.put('/:id', c.edit);
  router.delete('/:id', c.remove);
  return router;
}
