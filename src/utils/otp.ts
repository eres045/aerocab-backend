import crypto from 'crypto';

export function generateOtp(): string {
  return crypto.randomInt(100000, 999999).toString();
}

export function otpExpiryMs(minutes = 5): number {
  return Date.now() + minutes * 60 * 1000;
}
