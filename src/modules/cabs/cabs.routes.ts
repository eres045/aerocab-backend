import { Router } from 'express';
import { getNearbyCabs } from './cabs.controller';

const router = Router();

router.get('/cabs/nearby', getNearbyCabs);

export default router;
