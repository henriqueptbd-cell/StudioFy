import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
    ArrowUpRight,
    CalendarClock,
    CalendarDays,
    ChartColumn,
    Scissors,
    Users,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { listAdminAppointments } from '@/services/appointments';
import { fetchAdminCustomers } from '@/services/customers';
import { fetchTenantSettings } from '@/services/tenantSettings';
import { fetchAdminServices } from '@/services/tenantServices';
import { DEFAULT_TZ, endOfZonedDayIso, todayInTimeZone, zonedToUtcIso } from '@/utils/timezone';

export const DashboardPage: React.FC = () => {
    const { user } = useAuth();

    const { data: settings } = useQuery({
        queryKey: ['admin-settings'],
        queryFn: fetchTenantSettings,
    });

    const timeZone = settings?.tenant.timezone ?? DEFAULT_TZ;
    const today = todayInTimeZone(timeZone);
    const todayAppointmentsQuery = useQuery({
        queryKey: [
            'admin-appointments',
            {
                startDate: zonedToUtcIso(today, '00:00', timeZone),
                endDate: endOfZonedDayIso(today, timeZone),
            },
        ],
        queryFn: () =>
            listAdminAppointments({
                startDate: zonedToUtcIso(today, '00:00', timeZone),
                endDate: endOfZonedDayIso(today, timeZone),
            }),
    });
    const pendingAppointmentsQuery = useQuery({
        queryKey: ['admin-appointments', { status: 'PENDENTE' }],
        queryFn: () => listAdminAppointments({ status: 'PENDENTE' }),
    });
    const customersQuery = useQuery({
        queryKey: ['admin-customers', ''],
        queryFn: () => fetchAdminCustomers(),
    });
    const servicesQuery = useQuery({
        queryKey: ['admin-services'],
        queryFn: fetchAdminServices,
    });

    const todayAppointments = todayAppointmentsQuery.data ?? [];
    const todayCompleted = todayAppointments.filter((item) => item.status === 'CONCLUIDO').length;
    const pendingCount = pendingAppointmentsQuery.data?.length ?? 0;
    const customerCount = customersQuery.data?.length ?? 0;
    const activeServiceCount = (servicesQuery.data ?? []).filter((service) => service.active).length;

    return (
        <div>
            <header className="mb-6">
                <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
                    Painel
                </p>
                <h1 className="mt-1 text-3xl font-bold leading-tight tracking-tight text-zinc-950">
                    Olá, {user?.name?.split(' ')[0] || 'Admin'} 👋
                </h1>
                <p className="mt-2 text-base text-zinc-600">
                    Gerencie sua agenda e seus serviços em um só lugar.
                </p>
            </header>

            <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
                <StatCard
                    to="/admin/agendamentos"
                    icon={<CalendarClock className="size-5" />}
                    label="Hoje"
                    value={todayAppointments.length}
                    hint={
                        todayCompleted > 0
                            ? `${todayCompleted} concluído${todayCompleted === 1 ? '' : 's'}`
                            : 'atendimentos no dia'
                    }
                    loading={todayAppointmentsQuery.isLoading}
                    error={todayAppointmentsQuery.isError}
                />
                <StatCard
                    to="/admin/agendamentos"
                    icon={<CalendarDays className="size-5" />}
                    label="Pendentes"
                    value={pendingCount}
                    hint="aguardando confirmação"
                    loading={pendingAppointmentsQuery.isLoading}
                    error={pendingAppointmentsQuery.isError}
                />
                <StatCard
                    to="/admin/clientes"
                    icon={<Users className="size-5" />}
                    label="Clientes"
                    value={customerCount}
                    hint="cadastrados na agenda"
                    loading={customersQuery.isLoading}
                    error={customersQuery.isError}
                />
                <StatCard
                    to="/admin/servicos"
                    icon={<Scissors className="size-5" />}
                    label="Serviços"
                    value={activeServiceCount}
                    hint="ativos para agendamento"
                    loading={servicesQuery.isLoading}
                    error={servicesQuery.isError}
                />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <QuickAction
                    to="/admin/agendamentos"
                    icon={<CalendarDays className="size-6" />}
                    title="Ver agendamentos"
                    description="Acompanhe, confirme e gerencie as solicitações do dia."
                />
                <QuickAction
                    to="/admin/servicos"
                    icon={<Scissors className="size-6" />}
                    title="Gerenciar serviços"
                    description="Cadastre novos serviços e preços do estabelecimento."
                />
                <QuickAction
                    to="/admin/relatorios"
                    icon={<ChartColumn className="size-6" />}
                    title="Ver relatórios"
                    description="Acompanhe horas e valor produzido por profissional."
                />
            </div>
        </div>
    );
};

const StatCard: React.FC<{
    to: string;
    icon: React.ReactNode;
    label: string;
    value: number;
    hint: string;
    loading?: boolean;
    error?: boolean;
}> = ({ to, icon, label, value, hint, loading, error }) => (
    <Link
        to={to}
        className="group rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm transition hover:border-zinc-300 hover:shadow-md active:scale-[0.99] md:p-5"
    >
        <div className="flex items-start justify-between gap-2">
            <span className="flex size-10 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600">
                {icon}
            </span>
            <ArrowUpRight className="size-4 text-zinc-300 transition group-hover:text-zinc-500" />
        </div>
        <p className="mt-3 text-sm font-medium text-zinc-600">{label}</p>
        {loading ? (
            <span className="mt-1 block h-9 w-14 animate-pulse rounded-lg bg-zinc-100" />
        ) : (
            <p className="text-3xl font-bold leading-tight text-zinc-900">
                {error ? '—' : value}
            </p>
        )}
        <p className="mt-1 text-sm text-zinc-500">{error ? 'Tente novamente' : hint}</p>
    </Link>
);

const QuickAction: React.FC<{
    to: string;
    icon: React.ReactNode;
    title: string;
    description: string;
}> = ({ to, icon, title, description }) => (
    <Link
        to={to}
        className="group flex items-start gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-zinc-300 hover:shadow-md active:scale-[0.99]"
    >
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-white">
            {icon}
        </span>
        <div className="min-w-0">
            <p className="text-base font-semibold text-zinc-900 group-hover:underline">{title}</p>
            <p className="mt-1 text-sm text-zinc-600">{description}</p>
        </div>
    </Link>
);
