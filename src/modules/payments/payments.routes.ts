import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import {
  listPaymentsAdmin,
  refundTransactionAdmin,
} from './payments.controller';

const router = Router();

router.get('/admin/payments', requireAuth(['admin']), listPaymentsAdmin);
router.post(
  '/admin/payments/:id/refund',
  requireAuth(['admin']),
  refundTransactionAdmin
);

export default router;
