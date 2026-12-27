import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import {
  createTicket,
  listTicketsAdmin,
  updateTicketStatusAdmin,
} from './support.controller';

const router = Router();

router.post('/support/tickets', requireAuth(), createTicket);
router.get('/admin/support', requireAuth(['admin']), listTicketsAdmin);
router.patch(
  '/admin/support/:id/status',
  requireAuth(['admin']),
  updateTicketStatusAdmin
);

export default router;
