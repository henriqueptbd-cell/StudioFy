import { Router } from 'express';
import { env } from '../config/env.js';
import { expirePendingAppointments } from '../modules/appointments/jobs/ExpireAppointmentsJob.js';
import { adminRoutes } from './admin.routes.js';
import { authRoutes } from './auth.routes.js';
import { createCronRoutes } from './cron.routes.js';
import { platformRoutes } from './platform.routes.js';
import { publicRoutes } from './public.routes.js';

const cronRoutes = createCronRoutes({
  cronSecret: env.CRON_SECRET,
  expireJob: expirePendingAppointments,
});
const routes = Router();

routes.use(authRoutes);
routes.use(publicRoutes);
routes.use(adminRoutes);
routes.use(cronRoutes);
routes.use(platformRoutes);

export { routes };
