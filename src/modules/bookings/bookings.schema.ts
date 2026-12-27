import { z } from 'zod';

export const estimateSchema = z.object({
  pickupLat: z.number(),
  pickupLng: z.number(),
  dropLat: z.number(),
  dropLng: z.number(),
  promoCode: z.string().optional(),
});

export const createBookingSchema = z.object({
  pickup: z.string().min(2),
  pickupLat: z.number(),
  pickupLng: z.number(),
  drop: z.string().min(2),
  dropLat: z.number(),
  dropLng: z.number(),
  vehicleType: z.enum(['Bike', 'Auto', 'Cab']),
  paymentMethod: z.enum(['UPI', 'Cash', 'Wallet', 'PhonePe', 'Paytm']).default('UPI'),
  promoCode: z.string().optional(),
});

export const assignRideSchema = z.object({
  riderName: z.string().min(1),
  pickup: z.string().min(2),
  drop: z.string().min(2),
  driverId: z.string().min(1),
});
