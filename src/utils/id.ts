import crypto from 'crypto';

export function makeId(prefix: string): string {
  const short = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${prefix}-${short}`;
}
