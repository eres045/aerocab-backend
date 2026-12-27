import { Request, Response } from 'express';
import { getIO } from '../../sockets';
import { db } from '../../store/db';
import { Driver } from '../../types/entities';
import { makeId } from '../../utils/id';

export function updateDriverLocation(req: Request, res: Response) {
  const driver = db.data.drivers.find((d) => d.id === req.auth?.sub);
  if (!driver) {
    res.status(404).json({ error: 'Driver not found' });
    return;
  }
  const { lat, lng, online } = req.body as {
    lat: number;
    lng: number;
    online?: boolean;
  };
  driver.lat = lat;
  driver.lng = lng;
  driver.lastLocationAt = new Date().toISOString();
  if (online === true && driver.status === 'Offline') driver.status = 'Online';
  if (online === false && driver.status === 'Online') driver.status = 'Offline';
  db.save();

  const payload = {
    driverId: driver.id,
    lat,
    lng,
    status: driver.status,
    plateNumber: driver.plateNumber,
  };
  getIO()?.to('admins').emit('driver:location', payload);
  res.json({ ok: true, location: payload });
}

export function getDriverActiveRide(req: Request, res: Response) {
  const ride =
    db.data.rides.find(
      (r) =>
        r.driverId === req.auth?.sub &&
        (r.status === 'En Route' || r.status === 'On Trip')
    ) ?? null;
  res.json({ ok: true, ride });
}

export function trackDriver(req: Request, res: Response) {
  const driverId = String(req.query.driverId ?? req.params.id ?? '');
  const driver = db.data.drivers.find((d) => d.id === driverId);
  if (!driver) {
    res.status(404).json({ error: 'Driver not found' });
    return;
  }
  res.json({
    ok: true,
    driver: {
      id: driver.id,
      name: driver.name,
      plateNumber: driver.plateNumber,
      vehicleType: driver.vehicleType,
      status: driver.status,
      lat: driver.lat,
      lng: driver.lng,
      lastLocationAt: driver.lastLocationAt,
    },
  });
}

export function listDriversAdmin(_req: Request, res: Response) {
  res.json({ ok: true, drivers: db.data.drivers });
}

export function createDriverAdmin(req: Request, res: Response) {
  const body = req.body as {
    name: string;
    phone: string;
    email?: string;
    vehicleType: 'Bike' | 'Auto' | 'Cab';
    plateNumber: string;
    city?: string;
  };
  const driver: Driver = {
    id: makeId('DRV'),
    name: body.name,
    phone: body.phone,
    email: body.email ?? '',
    status: 'Pending KYC',
    kycStatus: 'pending',
    vehicleType: body.vehicleType,
    plateNumber: body.plateNumber.toUpperCase(),
    rating: 5.0,
    totalTrips: 0,
    earningsToday: 0,
    city: body.city ?? db.data.settings.defaultCity,
    lat: null,
    lng: null,
    lastLocationAt: null,
    createdAt: new Date().toISOString(),
  };
  db.data.drivers.unshift(driver);
  db.save();
  res.status(201).json({ ok: true, driver });
}

export function reviewDriverKycAdmin(req: Request, res: Response) {
  const driver = db.data.drivers.find((d) => d.id === req.params.id);
  if (!driver) {
    res.status(404).json({ error: 'Driver not found' });
    return;
  }
  const { decision, reason } = req.body as {
    decision: 'approved' | 'rejected';
    reason?: string;
  };
  driver.kycStatus = decision;
  driver.kycReason = reason;
  driver.status = decision === 'approved' ? 'Offline' : 'Pending KYC';
  db.save();
  res.json({ ok: true, driver });
}
