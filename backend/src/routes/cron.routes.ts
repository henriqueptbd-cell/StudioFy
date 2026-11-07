import { Router } from 'express';
import { ensureCronAuthenticated } from '../shared/middlewares/ensureCronAuthenticated.js';

export const EXPIRE_APPOINTMENTS_CRON_PATH = '/api/v1/internal/jobs/expire-pending-appointments';

interface CronRouteDependencies {
  cronSecret: string | undefined;
  expireJob: () => Promise<number>;
}

export function createCronRoutes({ cronSecret, expireJob }: CronRouteDependencies) {
  const cronRoutes = Router();

  cronRoutes.post(
    EXPIRE_APPOINTMENTS_CRON_PATH,
    (_request, response, next) => {
      response.setHeader('Cache-Control', 'no-store');
      next();
    },
    ensureCronAuthenticated(cronSecret),
    async (_request, response, next) => {
      try {
        const expiredCount = await expireJob();
        return response.json({ success: true, data: { expiredCount } });
      } catch (error) {
        return next(error);
      }
    },
  );

  return cronRoutes;
}
