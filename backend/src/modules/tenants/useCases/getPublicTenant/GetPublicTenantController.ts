import { Request, Response } from 'express';
import { z } from 'zod';
import { and, asc, eq, inArray } from 'drizzle-orm';
import { db, withTenant } from '../../../../db/client.js';
import { tenants, services, users } from '../../../../db/schema.js';
import { AppError } from '../../../../shared/errors/AppError.js';

export class GetPublicTenantController {
  // Retorna dados públicos do tenant pelo slug
  async getTenant(request: Request, response: Response): Promise<Response> {
    const { slug } = request.params;

    if (typeof slug !== 'string') {
      throw new AppError('Slug inválido', 400, 'INVALID_SLUG');
    }

    const [tenant] = await db
      .select({
        id: tenants.id,
        name: tenants.name,
        slug: tenants.slug,
        phone: tenants.phone,
        timezone: tenants.timezone,
        logoUrl: tenants.logoUrl,
        primaryColor: tenants.primaryColor,
        status: tenants.status,
        publicBookingUntil: tenants.publicBookingUntil,
      })
      .from(tenants)
      .where(eq(tenants.slug, slug));

    if (!tenant || tenant.status !== 'ACTIVE') {
      throw new AppError('Estabelecimento não encontrado', 404, 'TENANT_NOT_FOUND');
    }

    return response.json({
      success: true,
      data: {
        id: tenant.id,
        name: tenant.name,
        slug: tenant.slug,
        phone: tenant.phone,
        timezone: tenant.timezone,
        logoUrl: tenant.logoUrl,
        primaryColor: tenant.primaryColor,
        publicBookingUntil: tenant.publicBookingUntil,
      },
    });
  }

  // Retorna apenas serviços ATIVOS do tenant pelo slug
  async getServices(request: Request, response: Response): Promise<Response> {
    const { slug } = request.params;

    if (typeof slug !== 'string') {
      throw new AppError('Slug inválido', 400, 'INVALID_SLUG');
    }

    const [tenant] = await db
      .select({ id: tenants.id, status: tenants.status })
      .from(tenants)
      .where(eq(tenants.slug, slug));

    if (!tenant || tenant.status !== 'ACTIVE') {
      throw new AppError('Estabelecimento não encontrado', 404, 'TENANT_NOT_FOUND');
    }

    const activeServices = await withTenant(tenant.id, (tx) =>
      tx
        .select({
          id: services.id,
          name: services.name,
          description: services.description,
          durationMinutes: services.durationMinutes,
          price: services.price,
        })
        .from(services)
        .where(and(eq(services.tenantId, tenant.id), eq(services.active, true))),
    );

    return response.json({
      success: true,
      data: activeServices,
    });
  }

  // Retorna apenas id e nome dos usuários ativos que podem atender.
  async getProfessionals(request: Request, response: Response): Promise<Response> {
    const { slug } = request.params;

    if (typeof slug !== 'string') {
      throw new AppError('Slug inválido', 400, 'INVALID_SLUG');
    }

    const [tenant] = await db
      .select({ id: tenants.id, status: tenants.status })
      .from(tenants)
      .where(eq(tenants.slug, slug));

    if (!tenant || tenant.status !== 'ACTIVE') {
      throw new AppError('Estabelecimento não encontrado', 404, 'TENANT_NOT_FOUND');
    }

    const activeProfessionals = await withTenant(tenant.id, (tx) =>
      tx
        .select({ id: users.id, name: users.name })
        .from(users)
        .where(
          and(
            eq(users.tenantId, tenant.id),
            eq(users.active, true),
            inArray(users.role, ['ADMIN', 'PROFESSIONAL']),
          ),
        )
        .orderBy(asc(users.name)),
    );

    return response.json({
      success: true,
      data: activeProfessionals,
    });
  }

  // Resolve o telefone de contato: profissional escolhido ou o principal ativo.
  async getContact(request: Request, response: Response): Promise<Response> {
    const { slug } = request.params;

    if (typeof slug !== 'string') {
      throw new AppError('Slug inválido', 400, 'INVALID_SLUG');
    }

    let professionalId: string | undefined;
    if (request.query.professionalId !== undefined) {
      const parsed = z
        .string()
        .uuid('ID de profissional inválido')
        .safeParse(request.query.professionalId);
      if (!parsed.success) {
        throw new AppError('ID de profissional inválido', 400, 'INVALID_PROFESSIONAL_ID');
      }
      professionalId = parsed.data;
    }

    const [tenant] = await db
      .select({ id: tenants.id, name: tenants.name, phone: tenants.phone, status: tenants.status })
      .from(tenants)
      .where(eq(tenants.slug, slug));

    if (!tenant || tenant.status !== 'ACTIVE') {
      throw new AppError('Estabelecimento não encontrado', 404, 'TENANT_NOT_FOUND');
    }

    if (professionalId) {
      const [professional] = await withTenant(tenant.id, (tx) =>
        tx
          .select({ id: users.id, name: users.name, phone: users.phone })
          .from(users)
          .where(
            and(
              eq(users.id, professionalId),
              eq(users.tenantId, tenant.id),
              eq(users.active, true),
              inArray(users.role, ['ADMIN', 'PROFESSIONAL']),
            ),
          )
          .limit(1),
      );
      if (!professional) {
        throw new AppError(
          'Profissional não encontrado ou inativo',
          404,
          'PROFESSIONAL_NOT_FOUND',
        );
      }
      return response.json({
        success: true,
        data: {
          id: professional.id,
          name: professional.name,
          phone: professional.phone ?? tenant.phone,
          isPrimary: false,
        },
      });
    }

    const [primaryAdmin] = await withTenant(tenant.id, (tx) =>
      tx
        .select({ id: users.id, name: users.name, phone: users.phone })
        .from(users)
        .where(
          and(
            eq(users.tenantId, tenant.id),
            eq(users.active, true),
            eq(users.role, 'ADMIN'),
          ),
        )
        .orderBy(asc(users.createdAt), asc(users.id))
        .limit(1),
    );

    return response.json({
      success: true,
      data: {
        id: primaryAdmin?.id ?? null,
        name: primaryAdmin?.name ?? tenant.name,
        phone: primaryAdmin?.phone ?? tenant.phone,
        isPrimary: true,
      },
    });
  }
}
