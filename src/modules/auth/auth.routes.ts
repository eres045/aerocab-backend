import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import { validateBody } from '../../middleware/validate';
import { adminLogin, getMe, sendOtp, verifyOtp } from './auth.controller';
import { adminLoginSchema, sendOtpSchema, verifyOtpSchema } from './auth.schema';

const router = Router();

router.post('/send-otp', validateBody(sendOtpSchema), sendOtp);
router.post('/verify-otp', validateBody(verifyOtpSchema), verifyOtp);
router.post('/admin/login', validateBody(adminLoginSchema), adminLogin);
router.get('/me', requireAuth(), getMe);

export default router;
