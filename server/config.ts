import dotenv from 'dotenv';
import path from 'node:path';

dotenv.config();

export const CONFIG = {
  PORT: Number(process.env.PORT || 3000),
  JWT_SECRET: process.env.JWT_SECRET || 'lumi-store-dev-jwt-secret-change-in-production',
  JWT_EXPIRES_IN: '7d',
  DATABASE_PATH: process.env.DATABASE_PATH || path.resolve(process.cwd(), 'data', 'lumi-store.db'),
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',
  FREE_SHIPPING_THRESHOLD: 250,
  STANDARD_SHIPPING_FEE: 18,
  IS_PRODUCTION: process.env.NODE_ENV === 'production',
} as const;
