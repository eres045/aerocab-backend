import { Request, Response } from 'express';
import { db } from '../../store/db';
import { haversineDistanceKm } from '../../utils/fare';

export function getNearbyCabs(req: Request, res: Response) {
  const lat = Number(req.query.lat ?? 12.9719);
  const lng = Number(req.query.lng ?? 77.6101);
  const radiusKm = Number(req.query.radiusKm ?? 8);
  const vehicleType = req.query.vehicleType ? String(req.query.vehicleType) : null;

  const cabs = db.data.drivers
    .filter(
      (d) =>
        d.status === 'Online' &&
        d.lat !== null &&
        d.lng !== null &&
        (!vehicleType || d.vehicleType === vehicleType)
    )
    .map((d) => ({
      driverId: d.id,
      driverName: d.name,
      vehicleType: d.vehicleType,
      plateNumber: d.plateNumber,
      rating: d.rating,
      lat: d.lat,
      lng: d.lng,
      distanceKm: haversineDistanceKm(lat, lng, d.lat!, d.lng!),
    }))
    .filter((c) => c.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);

  res.json({ ok: true, cabs });
}
