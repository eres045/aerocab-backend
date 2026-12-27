import { Request, Response } from 'express';
import { db } from '../../store/db';
import { Vehicle } from '../../types/entities';
import { makeId } from '../../utils/id';

export function listVehiclesAdmin(_req: Request, res: Response) {
  res.json({ ok: true, vehicles: db.data.vehicles });
}

export function createVehicleAdmin(req: Request, res: Response) {
  const { brand, model, type, plateNumber, driverName, fuelType, year } =
    req.body as Partial<Vehicle>;
  if (!brand || !model || !plateNumber || !type) {
    res.status(400).json({ error: 'brand, model, type, and plateNumber are required' });
    return;
  }
  const vehicle: Vehicle = {
    id: makeId('VEH'),
    brand,
    model,
    type,
    plateNumber: plateNumber.toUpperCase(),
    driverName: driverName ?? 'Unassigned',
    fuelType: fuelType ?? 'EV',
    year: year ?? new Date().getFullYear(),
    status: 'Active',
    lastService: new Date().toISOString().slice(0, 10),
  };
  db.data.vehicles.unshift(vehicle);
  db.save();
  res.status(201).json({ ok: true, vehicle });
}
