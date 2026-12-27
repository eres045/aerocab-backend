import { Request, Response } from 'express';
import { db } from '../../store/db';

export function getProfile(req: Request, res: Response) {
  const user = db.data.users.find((u) => u.id === req.auth?.sub);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  res.json({ ok: true, user });
}

export function updateProfile(req: Request, res: Response) {
  const user = db.data.users.find((u) => u.id === req.auth?.sub);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  const { name, email, city } = req.body as {
    name?: string;
    email?: string;
    city?: string;
  };
  if (name) user.name = name;
  if (email !== undefined) user.email = email;
  if (city) user.city = city;
  db.save();
  res.json({ ok: true, user });
}

export function listUsersAdmin(req: Request, res: Response) {
  const q = String(req.query.q ?? '').trim().toLowerCase();
  const users = q
    ? db.data.users.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.phone.includes(q) ||
          u.email.toLowerCase().includes(q)
      )
    : db.data.users;
  res.json({ ok: true, users });
}

export function updateUserStatusAdmin(req: Request, res: Response) {
  const user = db.data.users.find((u) => u.id === req.params.id);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  const { status } = req.body as { status: 'Active' | 'Inactive' | 'Flagged' };
  if (['Active', 'Inactive', 'Flagged'].includes(status)) {
    user.status = status;
    db.save();
  }
  res.json({ ok: true, user });
}
