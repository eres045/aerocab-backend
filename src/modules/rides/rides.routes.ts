import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import {
  cancelRide,
  getActiveRide,
  getRideHistory,
  updateRideStatus,
} from './rides.controller';

const router = Router();

router.get('/ride/active', requireAuth(), getActiveRide);
router.get('/ride/history', requireAuth(), getRideHistory);
router.post('/ride/status', requireAuth(['driver', 'admin']), updateRideStatus);
router.post('/ride/cancel', requireAuth(), cancelRide);

export default router;
