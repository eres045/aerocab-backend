import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import {
  getPublicFares,
  getSettingsAdmin,
  updateSettingsAdmin,
} from './settings.controller';

const router = Router();

router.get('/settings/fares', getPublicFares);
router.get('/admin/settings', requireAuth(['admin']), getSettingsAdmin);
router.put('/admin/settings', requireAuth(['admin']), updateSettingsAdmin);

export default router;
