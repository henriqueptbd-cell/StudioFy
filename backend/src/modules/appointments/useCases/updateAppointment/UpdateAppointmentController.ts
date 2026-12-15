import { Request, Response } from 'express';
import { z } from 'zod';
import { AppError } from '../../../../shared/errors/AppError.js';
import { UpdateAppointmentUseCase } from './UpdateAppointmentUseCase.js';

const updateAppointmentSchema = z
  .object({
    serviceId: z.string().uuid('ID de serviço inválido').optional(),
    startTime: z.string().datetime('Data/Hora deve estar em formato ISO (UTC)').optional(),
    professionalId: z.string().uuid('ID de profissional inválido').nullable().optional(),
  })
  .strict()
  .refine(
    (body) =>
      body.serviceId !== undefined ||
      body.startTime !== undefined ||
      body.professionalId !== undefined,
    { message: 'Informe ao menos um campo para atualizar', path: ['serviceId'] },
  );

export class UpdateAppointmentController {
  async handle(request: Request, response: Response): Promise<Response> {
    const user = request.user;
    if (!user) {
      throw new AppError('Usuário não autenticado.', 401, 'UNAUTHORIZED');
    }
    const appointmentId = z.string().uuid('ID de agendamento inválido').parse(request.params.id);
    const body = updateAppointmentSchema.parse(request.body);
    if (user.role !== 'ADMIN' && user.role !== 'PROFESSIONAL') {
      throw new AppError('Acesso negado', 403, 'FORBIDDEN');
    }
    if (user.role === 'PROFESSIONAL' && body.professionalId && body.professionalId !== user.id) {
      throw new AppError(
        'Profissionais só podem agendar para si mesmos',
        403,
        'FORBIDDEN_PROFESSIONAL_ASSIGNMENT',
      );
    }

    const updated = await new UpdateAppointmentUseCase().execute({
      tenantId: user.tenantId,
      actorId: user.id,
      actorRole: user.role,
      appointmentId,
      serviceId: body.serviceId,
      startTimeIso: body.startTime,
      professionalId: body.professionalId,
    });

    return response.json({ success: true, data: updated });
  }
}
