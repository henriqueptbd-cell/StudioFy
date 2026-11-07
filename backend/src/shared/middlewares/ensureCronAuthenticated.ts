import { timingSafeEqual } from 'node:crypto';
import type { RequestHandler } from 'express';
import { AppError } from '../errors/AppError.js';

function matchesBearerSecret(authorization: string | undefined, expectedSecret: string): boolean {
  const prefix = 'Bearer ';
  if (!authorization?.startsWith(prefix)) return false;

  const supplied = Buffer.from(authorization.slice(prefix.length), 'utf8');
  const expected = Buffer.from(expectedSecret, 'utf8');
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

export function ensureCronAuthenticated(secret: string | undefined): RequestHandler {
  return (request, _response, next) => {
    if (!secret) {
      return next(
        new AppError('A automação de expiração não está configurada.', 503, 'CRON_NOT_CONFIGURED'),
      );
    }

    if (!matchesBearerSecret(request.get('authorization'), secret)) {
      return next(new AppError('Não autorizado.', 401, 'CRON_UNAUTHORIZED'));
    }

    return next();
  };
}
