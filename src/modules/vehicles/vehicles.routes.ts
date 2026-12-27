import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import { createVehicleAdmin, listVehiclesAdmin } from './vehicles.controller';

const router = Router();

router.get('/admin/vehicles', requireAuth(['admin']), listVehiclesAdmin);
router.post('/admin/vehicles', requireAuth(['admin']), createVehicleAdmin);

export default router;
