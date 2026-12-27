import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import {
  createPromoAdmin,
  listPromosAdmin,
  togglePromoAdmin,
  validatePromo,
} from './promos.controller';

const router = Router();

router.post('/promos/validate', validatePromo);
router.get('/admin/promos', requireAuth(['admin']), listPromosAdmin);
router.post('/admin/promos', requireAuth(['admin']), createPromoAdmin);
router.patch('/admin/promos/:id/toggle', requireAuth(['admin']), togglePromoAdmin);

export default router;
