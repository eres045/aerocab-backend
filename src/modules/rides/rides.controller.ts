import { Request, Response } from 'express';
import { getIO } from '../../sockets';
import { db } from '../../store/db';
import { RideStatus } from '../../types/ride';
import { makeId } from '../../utils/id';

const ACTIVE_STATUSES: RideStatus[] = ['Pending', 'En Route', 'On Trip'];

export function getActiveRide(req: Request, res: Response) {
  const userId = req.auth?.sub;
  const ride =
    db.data.rides.find(
      (r) =>
        (r.riderId === userId || r.driverId === userId) &&
        ACTIVE_STATUSES.includes(r.status)
    ) ?? null;
  res.json({ ok: true, ride });
}

export function getRideHistory(req: Request, res: Response) {
  const userId = req.auth?.sub;
  const rides = db.data.rides.filter(
    (r) => r.riderId === userId || r.driverId === userId
  );
  res.json({ ok: true, rides });
}

export function updateRideStatus(req: Request, res: Response) {
  const { rideId, status } = req.body as { rideId: string; status: RideStatus };
  const ride = db.data.rides.find((r) => r.id === rideId);
  if (!ride) {
    res.status(404).json({ error: 'Ride not found' });
    return;
  }

  ride.status = status;
  ride.updatedAt = new Date().toISOString();

  if (req.auth?.role === 'driver' && !ride.driverId) {
    const driver = db.data.drivers.find((d) => d.id === req.auth?.sub);
    if (driver) {
      ride.driverId = driver.id;
      ride.driverName = driver.name;
      ride.plateNumber = driver.plateNumber;
    }
  }

  if (status === 'Completed') {
    const driver = db.data.drivers.find((d) => d.id === ride.driverId);
    if (driver) {
      driver.status = 'Online';
      driver.totalTrips += 1;
      driver.earningsToday += ride.fare - ride.commission;
    }
    const rider = db.data.users.find((u) => u.id === ride.riderId);
    if (rider) {
      rider.totalRides += 1;
      rider.totalSpent += ride.fare;
    }
    db.data.transactions.unshift({
      id: makeId('TXN'),
      bookingId: ride.id,
      riderName: ride.riderName,
      driverName: ride.driverName ?? 'Unassigned',
      amount: ride.fare,
      commission: ride.commission,
      method: ride.paymentMethod,
      status: 'Paid',
      createdAt: new Date().toISOString(),
    });
  } else if (status === 'Cancelled') {
    const driver = db.data.drivers.find((d) => d.id === ride.driverId);
    if (driver) driver.status = 'Online';
  }

  db.save();
  getIO()?.to('admins').emit('ride:status', ride);
  getIO()?.to(`ride:${ride.id}`).emit('ride:status', ride);
  res.json({ ok: true, ride });
}

export function cancelRide(req: Request, res: Response) {
  const { rideId } = req.body as { rideId: string };
  const ride = db.data.rides.find((r) => r.id === rideId);
  if (!ride) {
    res.status(404).json({ error: 'Ride not found' });
    return;
  }
  ride.status = 'Cancelled';
  ride.updatedAt = new Date().toISOString();
  const driver = db.data.drivers.find((d) => d.id === ride.driverId);
  if (driver) driver.status = 'Online';
  db.save();
  getIO()?.to('admins').emit('ride:status', ride);
  getIO()?.to(`ride:${ride.id}`).emit('ride:status', ride);
  res.json({ ok: true, ride });
}

export function rateRide(req: Request, res: Response) {
  const { rideId, stars, note } = req.body as {
    rideId: string;
    stars: number;
    note?: string;
  };
  const ride = db.data.rides.find((r) => r.id === rideId);
  if (!ride) {
    res.status(404).json({ error: 'Ride not found' });
    return;
  }
  if (ride.riderId !== req.auth?.sub && req.auth?.role !== 'admin') {
    res.status(403).json({ error: 'Not authorized to rate this ride' });
    return;
  }
  if (ride.status !== 'Completed') {
    res.status(400).json({ error: 'Only completed rides can be rated' });
    return;
  }
  const cleanStars = Math.round(Number(stars));
  if (!Number.isFinite(cleanStars) || cleanStars < 1 || cleanStars > 5) {
    res.status(400).json({ error: 'Rating must be between 1 and 5' });
    return;
  }

  ride.driverRating = cleanStars;
  ride.ratingNote = typeof note === 'string' ? note.trim().slice(0, 240) : '';
  ride.ratedAt = new Date().toISOString();
  ride.updatedAt = ride.ratedAt;

  let driverAverage: number | null = null;
  if (ride.driverId) {
    const driver = db.data.drivers.find((d) => d.id === ride.driverId);
    if (driver) {
      const ratedRides = db.data.rides.filter(
        (r) => r.driverId === driver.id && typeof r.driverRating === 'number'
      );
      if (ratedRides.length > 0) {
        const sum = ratedRides.reduce((acc, r) => acc + (r.driverRating ?? 0), 0);
        driver.rating = Number((sum / ratedRides.length).toFixed(1));
        driverAverage = driver.rating;
      }
    }
  }

  db.save();
  getIO()?.to('admins').emit('ride:status', ride);
  getIO()?.to(`ride:${ride.id}`).emit('ride:status', ride);
  res.json({ ok: true, ride, driverRating: driverAverage });
}
