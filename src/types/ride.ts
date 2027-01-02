export type VehicleType = 'Bike' | 'Auto' | 'Cab';
export type RideStatus = 'Pending' | 'En Route' | 'On Trip' | 'Completed' | 'Cancelled';
export type PaymentMethod = 'UPI' | 'Cash' | 'Wallet' | 'PhonePe' | 'Paytm';

export interface Ride {
  id: string;
  riderId: string;
  riderName: string;
  driverId: string | null;
  driverName: string | null;
  plateNumber: string | null;
  vehicleType: VehicleType;
  pickup: string;
  pickupLat: number;
  pickupLng: number;
  drop: string;
  dropLat: number;
  dropLng: number;
  distanceKm: number;
  etaMin: number;
  fare: number;
  commission: number;
  paymentMethod: PaymentMethod;
  promoCode?: string;
  discount: number;
  status: RideStatus;
  riderRating?: number;
  driverRating?: number;
  ratingNote?: string;
  ratedAt?: string;
  createdAt: string;
  updatedAt: string;
}
