import { Request, Response } from 'express';
import { env } from '../../config/env';
import { db } from '../../store/db';
import { makeId } from '../../utils/id';
import { signToken } from '../../utils/jwt';
import { generateOtp, otpExpiryMs } from '../../utils/otp';

export function sendOtp(req: Request, res: Response) {
  const { phone, role } = req.body as { phone: string; role: 'rider' | 'driver' };
  const code = generateOtp();
  db.data.otps = db.data.otps.filter((o) => !(o.phone === phone && o.role === role));
  db.data.otps.push({ phone, role, code, expiresAt: otpExpiryMs(5) });
  db.save();

  res.json({
    ok: true,
    message: 'OTP sent successfully',
    expiresInSec: 300,
    ...(env.OTP_DEV_ECHO ? { devOtp: code } : {}),
  });
}

export function verifyOtp(req: Request, res: Response) {
  const { phone, code, role, name } = req.body as {
    phone: string;
    code: string;
    role: 'rider' | 'driver';
    name?: string;
  };

  const record = db.data.otps.find(
    (o) => o.phone === phone && o.role === role && o.code === code
  );
  if (!record || record.expiresAt < Date.now()) {
    res.status(400).json({ error: 'Invalid or expired OTP' });
    return;
  }
  db.data.otps = db.data.otps.filter((o) => o !== record);

  if (role === 'rider') {
    let user = db.data.users.find((u) => u.phone === phone);
    if (!user) {
      user = {
        id: makeId('USR'),
        name: name || 'Rider',
        phone,
        email: '',
        city: db.data.settings.defaultCity,
        totalRides: 0,
        totalSpent: 0,
        rating: 5.0,
        status: 'Active',
        createdAt: new Date().toISOString(),
      };
      db.data.users.push(user);
    }
    db.save();
    const token = signToken({ sub: user.id, role: 'rider', phone: user.phone });
    res.json({ ok: true, token, user });
    return;
  }

  let driver = db.data.drivers.find((d) => d.phone === phone);
  if (!driver) {
    driver = {
      id: makeId('DRV'),
      name: name || 'Partner',
      phone,
      email: '',
      status: 'Pending KYC',
      kycStatus: 'pending',
      vehicleType: 'Cab',
      plateNumber: '',
      rating: 5.0,
      totalTrips: 0,
      earningsToday: 0,
      city: db.data.settings.defaultCity,
      lat: null,
      lng: null,
      lastLocationAt: null,
      createdAt: new Date().toISOString(),
    };
    db.data.drivers.push(driver);
  }
  db.save();
  const token = signToken({ sub: driver.id, role: 'driver', phone: driver.phone });
  res.json({ ok: true, token, driver });
}

export function adminLogin(req: Request, res: Response) {
  const { email, password } = req.body as { email: string; password: string };
  if (
    email.toLowerCase() !== env.ADMIN_EMAIL ||
    password !== env.ADMIN_PASSWORD
  ) {
    res.status(401).json({ error: 'Invalid admin credentials' });
    return;
  }
  const token = signToken({ sub: 'admin-root', role: 'admin', email: env.ADMIN_EMAIL });
  res.json({
    ok: true,
    token,
    admin: {
      id: 'admin-root',
      name: 'Admin',
      email: env.ADMIN_EMAIL,
      role: 'Super Admin',
    },
  });
}

export function getMe(req: Request, res: Response) {
  res.json({ ok: true, auth: req.auth });
}
