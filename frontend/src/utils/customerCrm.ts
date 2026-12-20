import { AdminCustomer } from '@/types';
import { formatDateBR } from '@/utils/format';
import { zonedDateAndTime } from '@/utils/timezone';

export type CustomerFilter = 'all' | 'return30' | 'upcoming' | 'never';

export const CUSTOMER_FILTERS: Array<{ value: CustomerFilter; label: string }> = [
    { value: 'all', label: 'Todos' },
    { value: 'return30', label: 'Retorno 30+' },
    { value: 'upcoming', label: 'Com agendamento' },
    { value: 'never', label: 'Sem visita' },
];

export function daysSince(iso: string): number {
    return Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000));
}

export function daysSinceLabel(iso: string): string {
    const days = daysSince(iso);
    if (days === 0) return 'hoje';
    if (days === 1) return 'ontem';
    return `há ${days} dias`;
}

export function matchesCustomerFilter(
    customer: AdminCustomer,
    filter: CustomerFilter,
): boolean {
    switch (filter) {
        case 'return30':
            return customer.lastVisitAt ? daysSince(customer.lastVisitAt) >= 30 : false;
        case 'upcoming':
            return Boolean(customer.nextAppointmentAt);
        case 'never':
            return !customer.lastVisitAt;
        default:
            return true;
    }
}

/** Linha curta exibida no cartão; o restante fica no diálogo de detalhes. */
export function getCustomerSummary(customer: AdminCustomer, timezone: string): string {
    if (customer.nextAppointmentAt) {
        const next = zonedDateAndTime(customer.nextAppointmentAt, timezone);
        return `Próximo agendamento: ${formatDateBR(next.date)} às ${next.time}`;
    }
    if (customer.lastVisitAt) {
        return `Última visita: ${daysSinceLabel(customer.lastVisitAt)}`;
    }
    return 'Sem visita concluída';
}
