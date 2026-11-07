import express from 'express';
import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { errorHandler } from '../shared/middlewares/errorHandler.js';
import { createCronRoutes, EXPIRE_APPOINTMENTS_CRON_PATH } from './cron.routes.js';

const cronSecret = 'test-cron-secret-that-is-at-least-32-characters-long';

function createApp(secret: string | undefined, expireJob: () => Promise<number>) {
  const app = express();
  app.use(createCronRoutes({ cronSecret: secret, expireJob }));
  app.use(errorHandler);
  return app;
}

describe('endpoint interno de expiração agendada', () => {
  afterEach(() => vi.restoreAllMocks());

  it('executa a rotina somente com o Bearer secret correto e retorna a contagem', async () => {
    const expireJob = vi.fn().mockResolvedValue(3);
    const app = createApp(cronSecret, expireJob);

    const response = await request(app)
      .post(EXPIRE_APPOINTMENTS_CRON_PATH)
      .set('Authorization', `Bearer ${cronSecret}`);

    expect(response.status).toBe(200);
    expect(response.headers['cache-control']).toBe('no-store');
    expect(response.body).toEqual({ success: true, data: { expiredCount: 3 } });
    expect(expireJob).toHaveBeenCalledOnce();
    expect(expireJob).toHaveBeenCalledWith();
  });

  it('recusa chamadas sem credencial e não executa a rotina', async () => {
    const expireJob = vi.fn().mockResolvedValue(0);
    const app = createApp(cronSecret, expireJob);

    const response = await request(app).post(EXPIRE_APPOINTMENTS_CRON_PATH);

    expect(response.status).toBe(401);
    expect(response.headers['cache-control']).toBe('no-store');
    expect(response.body.error.code).toBe('CRON_UNAUTHORIZED');
    expect(expireJob).not.toHaveBeenCalled();
  });

  it('recusa token diferente, inclusive token de salão, sem executar a rotina', async () => {
    const expireJob = vi.fn().mockResolvedValue(0);
    const app = createApp(cronSecret, expireJob);

    const response = await request(app)
      .post(EXPIRE_APPOINTMENTS_CRON_PATH)
      .set('Authorization', 'Bearer token-de-usuario-de-salao');

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('CRON_UNAUTHORIZED');
    expect(expireJob).not.toHaveBeenCalled();
  });

  it('falha fechado com 503 quando CRON_SECRET não está configurado', async () => {
    const expireJob = vi.fn().mockResolvedValue(0);
    const app = createApp(undefined, expireJob);

    const response = await request(app)
      .post(EXPIRE_APPOINTMENTS_CRON_PATH)
      .set('Authorization', `Bearer ${cronSecret}`);

    expect(response.status).toBe(503);
    expect(response.body.error.code).toBe('CRON_NOT_CONFIGURED');
    expect(expireJob).not.toHaveBeenCalled();
  });

  it('devolve erro interno padronizado quando a rotina falha', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const expireJob = vi.fn().mockRejectedValue(new Error('falha interna de banco'));
    const app = createApp(cronSecret, expireJob);

    const response = await request(app)
      .post(EXPIRE_APPOINTMENTS_CRON_PATH)
      .set('Authorization', `Bearer ${cronSecret}`);

    expect(response.status).toBe(500);
    expect(response.body.error.code).toBe('INTERNAL_SERVER_ERROR');
    expect(response.body.error.message).not.toContain(cronSecret);
    expect(expireJob).toHaveBeenCalledOnce();
    expect(errorSpy).toHaveBeenCalledOnce();
  });
});
