import { VehicleType } from './ride';

export type DriverStatus = 'Online' | 'On Trip' | 'Offline' | 'Pending KYC';

export interface KycDocumentMeta {
  docType: string;
  fileName: string;
  storagePath: string;
  contentType: string;
  uploadedAt: string;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  email: string;
  status: DriverStatus;
  kycStatus: 'pending' | 'approved' | 'rejected';
  kycReason?: string;
  kycDocuments?: Record<string, KycDocumentMeta>;
  vehicleType: VehicleType;
  plateNumber: string;
  rating: number;
  totalTrips: number;
  earningsToday: number;
  city: string;
  lat: number | null;
  lng: number | null;
  lastLocationAt: string | null;
  createdAt: string;
}

export interface RiderUser {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  totalRides: number;
  totalSpent: number;
  rating: number;
  status: 'Active' | 'Inactive' | 'Flagged';
  createdAt: string;
}

export interface Vehicle {
  id: string;
  brand: string;
  model: string;
  type: VehicleType;
  plateNumber: string;
  driverName: string;
  fuelType: 'Petrol' | 'CNG' | 'EV';
  year: number;
  status: 'Active' | 'Maintenance' | 'Idle';
  lastService: string;
}

export interface Transaction {
  id: string;
  bookingId: string;
  riderName: string;
  driverName: string;
  amount: number;
  commission: number;
  method: string;
  status: 'Paid' | 'Pending' | 'Refunded';
  createdAt: string;
}

export interface PromoCode {
  id: string;
  code: string;
  discountType: 'percent' | 'flat';
  value: number;
  maxCap: number;
  expiresAt: string;
  active: boolean;
}

export interface SupportTicket {
  id: string;
  subject: string;
  description: string;
  raisedBy: string;
  role: 'Rider' | 'Driver';
  priority: 'Low' | 'Medium' | 'High' | 'SOS';
  status: 'Open' | 'In Progress' | 'Resolved';
  createdAt: string;
}

export interface VehicleFareRule {
  baseFare: number;
  perKm: number;
  perMin: number;
  cancelFee: number;
}

export interface PlatformSettings {
  platformName: string;
  supportEmail: string;
  defaultCity: string;
  commissionPercent: number;
  maxSurge: number;
  fares: {
    Bike: VehicleFareRule;
    Auto: VehicleFareRule;
    Cab: VehicleFareRule;
  };
}
