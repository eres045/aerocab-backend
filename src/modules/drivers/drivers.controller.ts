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

const KYC_BUCKET = 'driver-kyc';

export async function uploadDriverKycDocument(req: Request, res: Response) {
  const driver = db.data.drivers.find((d) => d.id === req.auth?.sub);
  if (!driver) {
    res.status(404).json({ error: 'Driver not found' });
    return;
  }

  const supabase = db.getSupabaseClient();
  if (!supabase) {
    res.status(503).json({ error: 'Supabase Storage is not configured on this server' });
    return;
  }

  const { docType, fileName, contentType, base64Data } = req.body as {
    docType: string;
    fileName: string;
    contentType: string;
    base64Data: string;
  };

  const cleanBase64 = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
  const buffer = Buffer.from(cleanBase64, 'base64');
  if (buffer.length > 5 * 1024 * 1024) {
    res.status(400).json({ error: 'File exceeds 5 MB limit' });
    return;
  }

  const ext = fileName.includes('.') ? fileName.split('.').pop()!.replace(/[^a-zA-Z0-9]/g, '') : 'bin';
  const slug = docType.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const storagePath = `${driver.id}/${slug}-${Date.now()}.${ext}`;

  const { error } = await supabase.storage
    .from(KYC_BUCKET)
    .upload(storagePath, buffer, { contentType, upsert: true });

  if (error) {
    res.status(500).json({ error: `Storage upload failed: ${error.message}` });
    return;
  }

  const meta = {
    docType,
    fileName,
    storagePath,
    contentType,
    uploadedAt: new Date().toISOString(),
  };
  driver.kycDocuments = { ...(driver.kycDocuments ?? {}), [docType]: meta };
  driver.kycStatus = 'pending';
  db.save();

  res.status(201).json({ ok: true, document: meta, kycDocuments: driver.kycDocuments });
}

export async function getDriverKycDocumentsAdmin(req: Request, res: Response) {
  const driver = db.data.drivers.find((d) => d.id === req.params.id);
  if (!driver) {
    res.status(404).json({ error: 'Driver not found' });
    return;
  }

  const docs = driver.kycDocuments ?? {};
  const supabase = db.getSupabaseClient();
  const result: Record<string, { docType: string; fileName: string; uploadedAt: string; signedUrl: string | null }> = {};

  for (const [key, meta] of Object.entries(docs)) {
    let signedUrl: string | null = null;
    if (supabase) {
      const { data } = await supabase.storage
        .from(KYC_BUCKET)
        .createSignedUrl(meta.storagePath, 3600);
      signedUrl = data?.signedUrl ?? null;
    }
    result[key] = {
      docType: meta.docType,
      fileName: meta.fileName,
      uploadedAt: meta.uploadedAt,
      signedUrl,
    };
  }

  res.json({ ok: true, documents: result });
}
