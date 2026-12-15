import { Request, Response } from 'express';
import { z } from 'zod';
import { AppError } from '../../../../shared/errors/AppError.js';
import { GetReportOverviewUseCase } from './GetReportOverviewUseCase.js';

const reportQuerySchema = z.object({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inicial inválida.'),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data final inválida.'),
  professionalId: z.string().uuid('Profissional inválido.').optional(),
});

export class GetReportOverviewController {
  async handle(request: Request, response: Response): Promise<Response> {
    const user = request.user;
    if (!user) {
      throw new AppError('Usuário não autenticado.', 401, 'UNAUTHORIZED');
    }

    const query = reportQuerySchema.parse(request.query);
    const report = await new GetReportOverviewUseCase().execute({
      tenantId: user.tenantId,
      actorId: user.id,
      actorRole: user.role,
      from: query.from,
      to: query.to,
      professionalId: query.professionalId,
    });

    return response.json({ success: true, data: report });
  }
}
