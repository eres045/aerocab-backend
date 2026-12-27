import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import { validateBody } from '../../middleware/validate';
import {
  createDriverAdmin,
  getDriverActiveRide,
  listDriversAdmin,
  reviewDriverKycAdmin,
  trackDriver,
  updateDriverLocation,
} from './drivers.controller';
import {
  createDriverSchema,
  driverLocationSchema,
  kycActionSchema,
} from './drivers.schema';

const router = Router();

router.post(
  '/driver/location',
  requireAuth(['driver']),
  validateBody(driverLocationSchema),
  updateDriverLocation
);
router.get('/driver/ride/active', requireAuth(['driver']), getDriverActiveRide);
router.get('/driver/track', trackDriver);

router.get('/admin/drivers', requireAuth(['admin']), listDriversAdmin);
router.post(
  '/admin/drivers',
  requireAuth(['admin']),
  validateBody(createDriverSchema),
  createDriverAdmin
);
router.patch(
  '/admin/drivers/:id/kyc',
  requireAuth(['admin']),
  validateBody(kycActionSchema),
  reviewDriverKycAdmin
);

export default router;
