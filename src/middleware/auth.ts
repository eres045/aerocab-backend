import { NextFunction, Request, Response } from 'express';
import { AuthPayload, UserRole } from '../types/auth';
import { verifyToken } from '../utils/jwt';

declare global {
  namespace Express {
    interface Request {
      auth?: AuthPayload;
    }
  }
}

export function requireAuth(roles?: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Missing or invalid Authorization header' });
      return;
    }
    try {
      const token = header.slice('Bearer '.length).trim();
      const payload = verifyToken(token);
      if (roles && !roles.includes(payload.role)) {
        res.status(403).json({ error: 'Forbidden: insufficient role' });
        return;
      }
      req.auth = payload;
      next();
    } catch {
      res.status(401).json({ error: 'Invalid or expired token' });
    }
  };
}
