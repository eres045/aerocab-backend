import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AuthPayload } from '../types/auth';

export function signToken(payload: AuthPayload, expiresIn = '7d'): string {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn } as jwt.SignOptions);
}

export function verifyToken(token: string): AuthPayload {
  return jwt.verify(token, env.JWT_SECRET) as AuthPayload;
}
