import { Request, Response } from 'express';
import { getIO } from '../../sockets';
import { db } from '../../store/db';
import { PaymentMethod, Ride, VehicleType } from '../../types/ride';
import { estimateFare, haversineDistanceKm } from '../../utils/fare';
import { makeId } from '../../utils/id';

function calcPromoDiscount(fare: number, code?: string): number {
  if (!code) return 0;
  const promo = db.data.promos.find(
    (p) => p.code.toUpperCase() === code.toUpperCase() && p.active
  );
  if (!promo) return 0;
  if (promo.discountType === 'flat') return Math.min(fare, promo.value);
  return Math.min(fare, promo.maxCap, Math.round((fare * promo.value) / 100));
}

export function estimateBooking(req: Request, res: Response) {
  const { pickupLat, pickupLng, dropLat, dropLng, promoCode } = req.body as {
    pickupLat: number;
    pickupLng: number;
    dropLat: number;
    dropLng: number;
    promoCode?: string;
  };
  const distanceKm = haversineDistanceKm(pickupLat, pickupLng, dropLat, dropLng);
  const tiers: VehicleType[] = ['Bike', 'Auto', 'Cab'];
  const estimates = tiers.map((vehicleType) => {
    const { fare, etaMin } = estimateFare(vehicleType, distanceKm, db.data.settings);
    const discount = calcPromoDiscount(fare, promoCode);
    return { vehicleType, distanceKm, etaMin, baseEstimate: fare, discount, finalFare: fare - discount };
  });
  res.json({ ok: true, distanceKm, estimates });
}

export function createBooking(req: Request, res: Response) {
  const body = req.body as {
    pickup: string;
    pickupLat: number;
    pickupLng: number;
    drop: string;
    dropLat: number;
    dropLng: number;
    vehicleType: VehicleType;
    paymentMethod: PaymentMethod;
    promoCode?: string;
  };
  const user = db.data.users.find((u) => u.id === req.auth?.sub);
  const distanceKm = haversineDistanceKm(
    body.pickupLat,
    body.pickupLng,
    body.dropLat,
    body.dropLng
  );
  const { fare, etaMin, commission } = estimateFare(
    body.vehicleType,
    distanceKm,
    db.data.settings
  );
  const discount = calcPromoDiscount(fare, body.promoCode);
  const now = new Date().toISOString();

  const ride: Ride = {
    id: makeId('RB'),
    riderId: user?.id ?? req.auth?.sub ?? 'guest',
    riderName: user?.name ?? 'Rider',
    driverId: null,
    driverName: null,
    plateNumber: null,
    vehicleType: body.vehicleType,
    pickup: body.pickup,
    pickupLat: body.pickupLat,
    pickupLng: body.pickupLng,
    drop: body.drop,
    dropLat: body.dropLat,
    dropLng: body.dropLng,
    distanceKm,
    etaMin,
    fare: fare - discount,
    commission,
    paymentMethod: body.paymentMethod,
    promoCode: body.promoCode,
    discount,
    status: 'Pending',
    riderRating: user?.rating ?? 5.0,
    createdAt: now,
    updatedAt: now,
  };

  db.data.rides.unshift(ride);
  db.save();
  getIO()?.to('admins').emit('ride:created', ride);
  res.status(201).json({ ok: true, ride });
}

export function listBookingsAdmin(req: Request, res: Response) {
  const status = req.query.status ? String(req.query.status) : null;
  const q = String(req.query.q ?? '').trim().toLowerCase();
  const rides = db.data.rides.filter((r) => {
    const matchStatus = !status || status === 'All' || r.status === status;
    const matchQ =
      !q ||
      r.id.toLowerCase().includes(q) ||
      r.riderName.toLowerCase().includes(q) ||
      (r.driverName ?? '').toLowerCase().includes(q) ||
      r.pickup.toLowerCase().includes(q) ||
      r.drop.toLowerCase().includes(q);
    return matchStatus && matchQ;
  });
  res.json({ ok: true, bookings: rides });
}

export function assignRideAdmin(req: Request, res: Response) {
  const { riderName, pickup, drop, driverId } = req.body as {
    riderName: string;
    pickup: string;
    drop: string;
    driverId: string;
  };
  const driver = db.data.drivers.find((d) => d.id === driverId);
  if (!driver) {
    res.status(404).json({ error: 'Driver not found' });
    return;
  }
  const now = new Date().toISOString();
  const ride: Ride = {
    id: makeId('RB'),
    riderId: 'admin-dispatch',
    riderName,
    driverId: driver.id,
    driverName: driver.name,
    plateNumber: driver.plateNumber,
    vehicleType: driver.vehicleType,
    pickup,
    pickupLat: driver.lat ?? 12.9719,
    pickupLng: driver.lng ?? 77.6101,
    drop,
    dropLat: 12.9352,
    dropLng: 77.6245,
    distanceKm: 4.5,
    etaMin: 8,
    fare: 180,
    commission: Math.round((180 * db.data.settings.commissionPercent) / 100),
    paymentMethod: 'Cash',
    discount: 0,
    status: 'En Route',
    createdAt: now,
    updatedAt: now,
  };
  driver.status = 'On Trip';
  db.data.rides.unshift(ride);
  db.save();
  getIO()?.to('admins').emit('ride:status', ride);
  res.status(201).json({ ok: true, ride });
}
