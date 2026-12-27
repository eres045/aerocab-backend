import { Request, Response } from 'express';
import { db } from '../../store/db';
import { PlatformSettings } from '../../types/entities';

export function getPublicFares(_req: Request, res: Response) {
  res.json({
    ok: true,
    fares: db.data.settings.fares,
    maxSurge: db.data.settings.maxSurge,
  });
}

export function getSettingsAdmin(_req: Request, res: Response) {
  res.json({ ok: true, settings: db.data.settings });
}

export function updateSettingsAdmin(req: Request, res: Response) {
  const incoming = req.body as Partial<PlatformSettings>;
  db.data.settings = {
    ...db.data.settings,
    ...incoming,
    fares: {
      ...db.data.settings.fares,
      ...(incoming.fares ?? {}),
    },
  };
  db.save();
  res.json({ ok: true, settings: db.data.settings });
}
