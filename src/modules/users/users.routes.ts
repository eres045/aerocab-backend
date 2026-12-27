import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import {
  getProfile,
  listUsersAdmin,
  updateProfile,
  updateUserStatusAdmin,
} from './users.controller';

const router = Router();

router.get('/user/profile', requireAuth(['rider']), getProfile);
router.put('/user/update', requireAuth(['rider']), updateProfile);
router.get('/admin/users', requireAuth(['admin']), listUsersAdmin);
router.patch('/admin/users/:id/status', requireAuth(['admin']), updateUserStatusAdmin);

export default router;
