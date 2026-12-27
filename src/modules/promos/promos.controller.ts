import { Request, Response } from 'express';
import { db } from '../../store/db';
import { PromoCode } from '../../types/entities';
import { makeId } from '../../utils/id';

export function validatePromo(req: Request, res: Response) {
  const code = String(req.body?.code ?? '').trim().toUpperCase();
  const promo = db.data.promos.find(
    (p) => p.code.toUpperCase() === code && p.active
  );
  if (!promo) {
    res.status(404).json({ error: 'Promo code not found or inactive' });
    return;
  }
  res.json({ ok: true, promo });
}

export function listPromosAdmin(_req: Request, res: Response) {
  res.json({ ok: true, promos: db.data.promos });
}

export function createPromoAdmin(req: Request, res: Response) {
  const { code, discountType, value, maxCap, expiresAt } =
    req.body as Partial<PromoCode>;
  if (!code || !value) {
    res.status(400).json({ error: 'code and value are required' });
    return;
  }
  const promo: PromoCode = {
    id: makeId('PRM'),
    code: code.trim().toUpperCase(),
    discountType: discountType ?? 'percent',
    value: Number(value),
    maxCap: Number(maxCap ?? 100),
    expiresAt: expiresAt ?? '2027-12-31',
    active: true,
  };
  db.data.promos.unshift(promo);
  db.save();
  res.status(201).json({ ok: true, promo });
}

export function togglePromoAdmin(req: Request, res: Response) {
  const promo = db.data.promos.find((p) => p.id === req.params.id);
  if (!promo) {
    res.status(404).json({ error: 'Promo not found' });
    return;
  }
  promo.active = !promo.active;
  db.save();
  res.json({ ok: true, promo });
}
