export type UserRole = 'rider' | 'driver' | 'admin';

export interface AuthPayload {
  sub: string;
  role: UserRole;
  phone?: string;
  email?: string;
}

export interface OtpRecord {
  phone: string;
  role: 'rider' | 'driver';
  code: string;
  expiresAt: number;
}
