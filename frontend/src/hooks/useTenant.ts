import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';
import { PublicContact, PublicProfessional, Service, TenantPublicData } from '@/types';

export function useTenantBySlug(slug: string) {
    return useQuery<TenantPublicData>({
        queryKey: ['tenant', slug],
        queryFn: async () => {
            const res = await api.get(`/public/tenants/${slug}`);
            return res.data.data;
        },
        enabled: Boolean(slug),
        staleTime: 1000 * 60 * 5,
        retry: false,
    });
}

export function usePublicServices(slug: string) {
    return useQuery<Service[]>({
        queryKey: ['services', slug],
        queryFn: async () => {
            const res = await api.get(`/public/tenants/${slug}/services`);
            return res.data.data;
        },
        enabled: Boolean(slug),
        staleTime: 1000 * 60 * 5,
    });
}

export function usePublicProfessionals(slug: string) {
    return useQuery<PublicProfessional[]>({
        queryKey: ['professionals', slug],
        queryFn: async () => {
            const res = await api.get(`/public/tenants/${slug}/professionals`);
            return res.data.data;
        },
        enabled: Boolean(slug),
        staleTime: 1000 * 60 * 5,
        retry: false,
    });
}

export function usePublicContact(slug: string, professionalId: string | null) {
    return useQuery<PublicContact>({
        queryKey: ['public-contact', slug, professionalId],
        queryFn: async () => {
            const res = await api.get(`/public/tenants/${slug}/contact`, {
                params: {
                    ...(professionalId ? { professionalId } : {}),
                },
            });
            return res.data.data;
        },
        enabled: Boolean(slug),
        staleTime: 1000 * 60 * 2,
        retry: false,
    });
}

export interface SlotsPayload {
    date: string;
    availableSlots: string[];
}

export function usePublicSlots(
    slug: string,
    date: string,
    serviceId: string | null,
    professionalId: string | null
) {
    return useQuery<SlotsPayload>({
        queryKey: ['slots', slug, date, serviceId, professionalId],
        queryFn: async () => {
            const res = await api.get(`/public/tenants/${slug}/slots`, {
                params: {
                    date,
                    serviceId,
                    ...(professionalId ? { professionalId } : {}),
                },
            });
            return res.data.data;
        },
        enabled: Boolean(slug) && Boolean(date) && Boolean(serviceId) && Boolean(professionalId),
        staleTime: 1000 * 60 * 2,
    });
}
