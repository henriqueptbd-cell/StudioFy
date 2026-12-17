import { Request, Response } from 'express';
import { z } from 'zod';
import { GetAvailableSlotsUseCase } from './GetAvailableSlotsUseCase.js';
import { AppError } from '../../../../shared/errors/AppError.js';

export class GetAvailableSlotsController {
    async handle(request: Request, response: Response): Promise<Response> {
        const { slug } = request.params;
        const { date, serviceId, professionalId } = request.query;

        if (typeof slug !== 'string') {
            throw new AppError('Slug inválido', 400, 'INVALID_SLUG');
        }

        if (typeof date !== 'string' || typeof serviceId !== 'string') {
            throw new AppError('Data (YYYY-MM-DD) e serviceId são obrigatórios', 400, 'MISSING_QUERY_PARAMS');
        }

        let parsedProfessionalId: string | undefined;
        if (professionalId !== undefined) {
            const parsed = z.string().uuid('ID de profissional inválido').safeParse(professionalId);
            if (!parsed.success) {
                throw new AppError('ID de profissional inválido', 400, 'INVALID_PROFESSIONAL_ID');
            }
            parsedProfessionalId = parsed.data;
        }

        const getAvailableSlotsUseCase = new GetAvailableSlotsUseCase();
        const availableSlots = await getAvailableSlotsUseCase.execute({
            slug,
            dateStr: date,
            serviceId,
            professionalId: parsedProfessionalId,
        });

        return response.json({
            success: true,
            data: {
                date,
                availableSlots,
            },
        });
    }
}
