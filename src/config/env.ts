import dotenv from 'dotenv';

dotenv.config();

export const env = {
  PORT: Number(process.env.PORT) || 4000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  JWT_SECRET: process.env.JWT_SECRET || 'aerocab-dev-jwt-secret-change-in-prod',
  ADMIN_EMAIL: (process.env.ADMIN_EMAIL || 'admin@aerocab.app').toLowerCase(),
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || 'ChangeMe123!',
  CORS_ORIGINS: (
    process.env.CORS_ORIGINS ||
    'http://localhost:5173,http://127.0.0.1:4173,https://aerocab-admin-dashboard.onrender.com'
  )
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  OTP_DEV_ECHO: process.env.OTP_DEV_ECHO !== 'false',
  DATA_FILE: process.env.DATA_FILE || './data/aerocab-db.json',
  SUPABASE_URL: (process.env.SUPABASE_URL || '').trim(),
  SUPABASE_SERVICE_ROLE_KEY: (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim(),
};
