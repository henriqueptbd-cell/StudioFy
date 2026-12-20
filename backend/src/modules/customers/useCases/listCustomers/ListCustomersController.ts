import { Request, Response } from 'express';
import { z } from 'zod';
import { and, asc, desc, eq, gte, ilike, inArray, or, sql } from 'drizzle-orm';
import { withTenant } from '../../../../db/client.js';
import { appointments, customers, services, users } from '../../../../db/schema.js';
import { AppError } from '../../../../shared/errors/AppError.js';

const listQuerySchema = z.object({
    search: z.string().trim().max(100, 'Busca muito longa').optional(),
});

export class ListCustomersController {
    async handle(request: Request, response: Response): Promise<Response> {
        const tenantId = request.user?.tenantId;

        if (!tenantId || typeof tenantId !== 'string') {
            throw new AppError('Contexto do tenant não informado ou inválido', 400, 'MISSING_TENANT');
        }

        const { search } = listQuerySchema.parse(request.query);
        const conditions = [eq(customers.tenantId, tenantId)];

        if (search) {
            const digits = search.replace(/\D/g, '');
            const nameMatch = ilike(customers.name, `%${search}%`);
            const phoneMatch = digits ? ilike(customers.phone, `%${digits}%`) : undefined;
            conditions.push(phoneMatch ? or(nameMatch, phoneMatch)! : nameMatch);
        }

        const now = new Date();

        const sorted = await withTenant(tenantId, async (tx) => {
            // Um mesmo telefone pode ter mais de um registro de cliente (nomes
            // diferentes). A consulta mantém apenas o registro mais recente por
            // telefone para não duplicar contatos na agenda.
            const list = await tx
                .selectDistinctOn([customers.phone], {
                    id: customers.id,
                    name: customers.name,
                    phone: customers.phone,
                    createdAt: customers.createdAt,
                })
                .from(customers)
                .where(and(...conditions))
                .orderBy(customers.phone, desc(customers.createdAt));

            if (list.length === 0) return [];

            const phones = [...new Set(list.map((customer) => customer.phone))];
            const baseFilters = [
                eq(appointments.tenantId, tenantId),
                eq(customers.tenantId, tenantId),
                inArray(customers.phone, phones),
            ];

            // O histórico é agregado por telefone, pois registros duplicados do
            // mesmo contato podem ter apontado para ids diferentes de customers.
            const lastVisits = await tx
                .selectDistinctOn([customers.phone], {
                    phone: customers.phone,
                    lastVisitAt: appointments.startTime,
                    lastServiceName: services.name,
                    lastProfessionalName: users.name,
                })
                .from(appointments)
                .innerJoin(customers, eq(customers.id, appointments.customerId))
                .leftJoin(services, eq(services.id, appointments.serviceId))
                .leftJoin(users, eq(users.id, appointments.professionalId))
                .where(
                    and(
                        ...baseFilters,
                        eq(appointments.status, 'CONCLUIDO'),
                    ),
                )
                .orderBy(customers.phone, desc(appointments.startTime));

            const visitCounts = await tx
                .select({
                    phone: customers.phone,
                    visitCount: sql<number>`count(*)::int`,
                })
                .from(appointments)
                .innerJoin(customers, eq(customers.id, appointments.customerId))
                .where(
                    and(
                        ...baseFilters,
                        eq(appointments.status, 'CONCLUIDO'),
                    ),
                )
                .groupBy(customers.phone);

            const nextAppointments = await tx
                .selectDistinctOn([customers.phone], {
                    phone: customers.phone,
                    nextAppointmentAt: appointments.startTime,
                    nextServiceName: services.name,
                    nextProfessionalName: users.name,
                })
                .from(appointments)
                .innerJoin(customers, eq(customers.id, appointments.customerId))
                .leftJoin(services, eq(services.id, appointments.serviceId))
                .leftJoin(users, eq(users.id, appointments.professionalId))
                .where(
                    and(
                        ...baseFilters,
                        inArray(appointments.status, ['PENDENTE', 'CONFIRMADO']),
                        gte(appointments.startTime, now),
                    ),
                )
                .orderBy(customers.phone, asc(appointments.startTime));

            const lastVisitByPhone = new Map(
                lastVisits.map((row) => [row.phone, row]),
            );
            const visitCountByPhone = new Map(
                visitCounts.map((row) => [row.phone, Number(row.visitCount)]),
            );
            const nextAppointmentByPhone = new Map(
                nextAppointments.map((row) => [row.phone, row]),
            );

            return list
                .map((customer) => {
                    const last = lastVisitByPhone.get(customer.phone);
                    const next = nextAppointmentByPhone.get(customer.phone);
                    return {
                        ...customer,
                        lastVisitAt: last?.lastVisitAt ?? null,
                        lastServiceName: last?.lastServiceName ?? null,
                        lastProfessionalName: last?.lastProfessionalName ?? null,
                        visitCount: visitCountByPhone.get(customer.phone) ?? 0,
                        nextAppointmentAt: next?.nextAppointmentAt ?? null,
                        nextServiceName: next?.nextServiceName ?? null,
                        nextProfessionalName: next?.nextProfessionalName ?? null,
                    };
                })
                .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
        });

        return response.json({
            success: true,
            data: sorted,
        });
    }
}
