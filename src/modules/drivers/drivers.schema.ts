import { z } from 'zod';

export const driverLocationSchema = z.object({
  lat: z.number(),
  lng: z.number(),
  online: z.boolean().optional(),
});

export const createDriverSchema = z.object({
  name: z.string().min(2),
  phone: z.string().min(8).max(16),
  email: z.string().email().optional().default(''),
  vehicleType: z.enum(['Bike', 'Auto', 'Cab']),
  plateNumber: z.string().min(4).max(20),
  city: z.string().optional().default('Bengaluru'),
});

export const kycActionSchema = z.object({
  decision: z.enum(['approved', 'rejected']),
  reason: z.string().optional(),
});

export const kycUploadSchema = z.object({
  docType: z.enum([
    'Driving License',
    'RC Book (Registration)',
    'Aadhaar / ID Proof',
    'Commercial Insurance',
  ]),
  fileName: z.string().min(1).max(160),
  contentType: z.enum(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
  base64Data: z.string().min(10),
});
