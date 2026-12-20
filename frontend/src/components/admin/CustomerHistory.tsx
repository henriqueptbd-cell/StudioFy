import React from 'react';
import { AdminCustomer } from '@/types';
import { formatDateBR } from '@/utils/format';
import { daysSinceLabel } from '@/utils/customerCrm';
import { zonedDateAndTime } from '@/utils/timezone';

export const CustomerHistory: React.FC<{ customer: AdminCustomer; timezone: string }> = ({
    customer,
    timezone,
}) => {
    const lastVisit = customer.lastVisitAt
        ? zonedDateAndTime(customer.lastVisitAt, timezone)
        : null;
    const nextVisit = customer.nextAppointmentAt
        ? zonedDateAndTime(customer.nextAppointmentAt, timezone)
        : null;

    const lastVisitValue = lastVisit ? formatDateBR(lastVisit.date) : 'Sem visita';
    const lastVisitHint = customer.lastVisitAt
        ? daysSinceLabel(customer.lastVisitAt)
        : 'Nenhum atendimento concluído';

    const lastServiceValue =
        customer.lastServiceName || (customer.lastVisitAt ? 'Atendimento concluído' : '—');
    const lastServiceHint = customer.lastProfessionalName
        ? `com ${customer.lastProfessionalName}`
        : customer.lastVisitAt
          ? undefined
          : 'Sem histórico concluído';

    const nextVisitValue = nextVisit
        ? `${formatDateBR(nextVisit.date)} às ${nextVisit.time}`
        : 'Sem agendamento';
    const nextVisitHint = customer.nextAppointmentAt
        ? [customer.nextServiceName, customer.nextProfessionalName].filter(Boolean).join(' · ') ||
          'Agendamento futuro'
        : 'Nenhum horário futuro';

    const visitValue = customer.visitCount.toLocaleString('pt-BR');
    const visitHint =
        customer.visitCount === 1 ? 'atendimento concluído' : 'atendimentos concluídos';

    return (
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
            <CustomerInfo label="Última visita" value={lastVisitValue} hint={lastVisitHint} />
            <CustomerInfo
                label="Último atendimento"
                value={lastServiceValue}
                hint={lastServiceHint}
            />
            <CustomerInfo label="Próximo agendamento" value={nextVisitValue} hint={nextVisitHint} />
            <CustomerInfo label="Visitas" value={visitValue} hint={visitHint} />
        </div>
    );
};

const CustomerInfo: React.FC<{ label: string; value: string; hint?: string }> = ({
    label,
    value,
    hint,
}) => (
    <div className="rounded-xl bg-zinc-50 px-3 py-2.5">
        <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{label}</p>
        <p className="mt-1 text-sm font-semibold leading-snug text-zinc-800">{value}</p>
        {hint && <p className="mt-0.5 text-xs leading-snug text-zinc-500">{hint}</p>}
    </div>
);
