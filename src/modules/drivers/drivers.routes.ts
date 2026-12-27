import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import { validateBody } from '../../middleware/validate';
import {
  createDriverAdmin,
  getDriverActiveRide,
  getDriverKycDocumentsAdmin,
  listDriversAdmin,
  reviewDriverKycAdmin,
  trackDriver,
  updateDriverLocation,
  uploadDriverKycDocument,
} from './drivers.controller';
import {
  createDriverSchema,
  driverLocationSchema,
  kycActionSchema,
  kycUploadSchema,
} from './drivers.schema';

const router = Router();

router.post(
  '/driver/location',
  requireAuth(['driver']),
  validateBody(driverLocationSchema),
  updateDriverLocation
);
router.post(
  '/driver/kyc/upload',
  requireAuth(['driver']),
  validateBody(kycUploadSchema),
  uploadDriverKycDocument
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
router.get(
  '/admin/drivers/:id/kyc/documents',
  requireAuth(['admin']),
  getDriverKycDocumentsAdmin
);
router.patch(
  '/admin/drivers/:id/kyc',
  requireAuth(['admin']),
  validateBody(kycActionSchema),
  reviewDriverKycAdmin
);

export default router;
