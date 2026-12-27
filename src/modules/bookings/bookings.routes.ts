import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import { validateBody } from '../../middleware/validate';
import {
  assignRideAdmin,
  createBooking,
  estimateBooking,
  listBookingsAdmin,
} from './bookings.controller';
import {
  assignRideSchema,
  createBookingSchema,
  estimateSchema,
} from './bookings.schema';

const router = Router();

router.post('/booking/estimate', validateBody(estimateSchema), estimateBooking);
router.post('/booking/create', requireAuth(['rider']), validateBody(createBookingSchema), createBooking);
router.get('/admin/bookings', requireAuth(['admin']), listBookingsAdmin);
router.post('/admin/dispatch/assign', requireAuth(['admin']), validateBody(assignRideSchema), assignRideAdmin);

export default router;
