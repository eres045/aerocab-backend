import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import { getAnalyticsOverview } from './analytics.controller';

const router = Router();

router.get('/admin/analytics/overview', requireAuth(['admin']), getAnalyticsOverview);

export default router;
