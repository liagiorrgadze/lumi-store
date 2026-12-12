import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { CONFIG } from '../config.ts';
import { db } from '../db.ts';

export interface AuthPayload {
  userId: number;
  email: string;
  role: 'customer' | 'admin';
}

export interface AuthenticatedRequest extends Request {
  user?: AuthPayload;
}

export function signToken(payload: AuthPayload): string {
  return jwt.sign(payload, CONFIG.JWT_SECRET, { expiresIn: CONFIG.JWT_EXPIRES_IN });
}

export function verifyToken(token: string): AuthPayload | null {
  try {
    return jwt.verify(token, CONFIG.JWT_SECRET) as AuthPayload;
  } catch {
    return null;
  }
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const token = header.slice(7);
  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Invalid or expired token' });
    return;
  }

  const user = db.prepare('SELECT id, email, role FROM users WHERE id = ?').get(payload.userId) as
    | { id: number; email: string; role: 'customer' | 'admin' }
    | undefined;

  if (!user) {
    res.status(401).json({ error: 'Account no longer exists' });
    return;
  }

  req.user = { userId: user.id, email: user.email, role: user.role };
  next();
}

export function optionalAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    const payload = verifyToken(header.slice(7));
    if (payload) {
      const user = db.prepare('SELECT id, email, role FROM users WHERE id = ?').get(payload.userId) as
        | { id: number; email: string; role: 'customer' | 'admin' }
        | undefined;
      if (user) {
        req.user = { userId: user.id, email: user.email, role: user.role };
      }
    }
  }
  next();
}

export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  if (req.user.role !== 'admin') {
    res.status(403).json({ error: 'Administrator access required' });
    return;
  }
  next();
}
