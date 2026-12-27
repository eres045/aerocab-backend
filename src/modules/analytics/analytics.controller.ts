import { Request, Response } from 'express';
import { db } from '../../store/db';

export function getAnalyticsOverview(_req: Request, res: Response) {
  const rides = db.data.rides;
  const completed = rides.filter((r) => r.status === 'Completed');
  const activeRides = rides.filter(
    (r) => r.status === 'Pending' || r.status === 'En Route' || r.status === 'On Trip'
  );
  const totalRevenue = db.data.transactions
    .filter((t) => t.status === 'Paid')
    .reduce((sum, t) => sum + t.amount, 0);
  const avgRideTime =
    completed.length > 0
      ? Math.round(
          completed.reduce((sum, r) => sum + r.etaMin, 0) / completed.length
        )
      : 0;

  const mixCounts = { Cab: 0, Auto: 0, Bike: 0 };
  for (const r of rides) mixCounts[r.vehicleType] += 1;
  const totalMix = rides.length || 1;

  res.json({
    ok: true,
    kpis: {
      totalBookings: rides.length,
      activeUsers: db.data.users.length,
      activeDrivers: db.data.drivers.filter((d) => d.status === 'Online' || d.status === 'On Trip').length,
      totalRevenue,
      avgRideTimeMin: avgRideTime,
      activeRidesCount: activeRides.length,
    },
    vehicleMix: [
      { name: 'Aero Cab', value: Math.round((mixCounts.Cab / totalMix) * 100), color: '#7c5cff' },
      { name: 'Aero Auto', value: Math.round((mixCounts.Auto / totalMix) * 100), color: '#3b82f6' },
      { name: 'Aero Bike', value: Math.round((mixCounts.Bike / totalMix) * 100), color: '#10b981' },
    ],
  });
}
