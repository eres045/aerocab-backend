import { Router } from 'express';
import { db } from '../../store/db';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'aerocab-backend',
    database: db.mode,
    uptimeSec: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    counts: {
      users: db.data.users.length,
      drivers: db.data.drivers.length,
      rides: db.data.rides.length,
    },
  });
});

export default router;
