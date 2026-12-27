import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { corsOptions } from './config/cors';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import analyticsRoutes from './modules/analytics/analytics.routes';
import authRoutes from './modules/auth/auth.routes';
import bookingsRoutes from './modules/bookings/bookings.routes';
import cabsRoutes from './modules/cabs/cabs.routes';
import driversRoutes from './modules/drivers/drivers.routes';
import healthRoutes from './modules/health/health.routes';
import paymentsRoutes from './modules/payments/payments.routes';
import promosRoutes from './modules/promos/promos.routes';
import ridesRoutes from './modules/rides/rides.routes';
import settingsRoutes from './modules/settings/settings.routes';
import supportRoutes from './modules/support/support.routes';
import usersRoutes from './modules/users/users.routes';
import vehiclesRoutes from './modules/vehicles/vehicles.routes';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors(corsOptions));
  app.use(express.json({ limit: '10mb' }));

  app.use('/api', healthRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api', usersRoutes);
  app.use('/api', cabsRoutes);
  app.use('/api', bookingsRoutes);
  app.use('/api', ridesRoutes);
  app.use('/api', driversRoutes);
  app.use('/api', vehiclesRoutes);
  app.use('/api', paymentsRoutes);
  app.use('/api', promosRoutes);
  app.use('/api', supportRoutes);
  app.use('/api', analyticsRoutes);
  app.use('/api', settingsRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
