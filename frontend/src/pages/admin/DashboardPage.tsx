import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
    ArrowUpRight,
    CalendarClock,
    CalendarDays,
    Check,
    Copy,
    ChartColumn,
    Scissors,
    Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/contexts/AuthContext';
import { AnimatedNumber } from '@/components/motion/AnimatedNumber';
import { listAdminAppointments } from '@/services/appointments';
import { fetchAdminCustomers } from '@/services/customers';
import { fetchTenantSettings } from '@/services/tenantSettings';
import { fetchAdminServices } from '@/services/tenantServices';
import { DEFAULT_TZ, endOfZonedDayIso, todayInTimeZone, zonedToUtcIso } from '@/utils/timezone';

export const DashboardPage: React.FC = () => {
    const { user } = useAuth();
    const [copied, setCopied] = useState(false);

    const { data: settings } = useQuery({
        queryKey: ['admin-settings'],
        queryFn: fetchTenantSettings,
    });

    const storeName = settings?.tenant.name || 'Sua loja';
    const storeSlug = settings?.tenant.slug;
    const storeUrl =
        storeSlug && typeof window !== 'undefined'
            ? `${window.location.origin}/${storeSlug}`
            : '';
    const inviteText = storeUrl
        ? `Agende seu horário no ${storeName}: ${storeUrl}`
        : '';

    useEffect(() => {
        if (!copied) return;
        const timer = window.setTimeout(() => setCopied(false), 2200);
        return () => window.clearTimeout(timer);
    }, [copied]);

    const handleCopyInvite = async () => {
        if (!inviteText) return;
        try {
            await navigator.clipboard.writeText(inviteText);
            setCopied(true);
            toast.success('Convite copiado com o nome e o link da loja.');
        } catch {
            toast.error('Não foi possível copiar. Copie o link manualmente.');
        }
    };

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
            <section className="animate-rise relative mb-6 overflow-hidden rounded-3xl bg-zinc-900 p-5 text-white shadow-sm md:p-6">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-[var(--primary-color)] opacity-20 blur-3xl"
                />
                <p className="text-xs font-semibold uppercase tracking-widest text-zinc-300">
                    Painel da loja
                </p>
                <h1 className="mt-1 break-words text-3xl font-bold leading-tight tracking-tight text-white">
                    {storeName}
                </h1>
                {storeUrl ? (
                    <p className="mt-2 break-all text-sm text-zinc-300">{storeUrl}</p>
                ) : (
                    <span className="mt-2 block h-4 w-56 max-w-full animate-pulse rounded bg-zinc-700" />
                )}
                <p className="mt-2 text-base text-zinc-300">
                    Olá, {user?.name?.split(' ')[0] || 'Admin'} 👋
                </p>
                <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-zinc-300">
                        O convite copia o nome da loja e o link para você enviar aos seus clientes.
                    </p>
                    <button
                        type="button"
                        onClick={handleCopyInvite}
                        disabled={!storeUrl}
                        aria-label={
                            copied ? 'Convite copiado' : 'Copiar convite com nome e link da loja'
                        }
                        className={`inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-100 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto ${
                            copied ? 'animate-pop' : ''
                        }`}
                    >
                        {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                        {copied ? 'Copiado!' : 'Copiar convite'}
                    </button>
                </div>
            </section>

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
                    index={0}
                />
                <StatCard
                    to="/admin/agendamentos"
                    icon={<CalendarDays className="size-5" />}
                    label="Pendentes"
                    value={pendingCount}
                    hint="aguardando confirmação"
                    loading={pendingAppointmentsQuery.isLoading}
                    error={pendingAppointmentsQuery.isError}
                    index={1}
                />
                <StatCard
                    to="/admin/clientes"
                    icon={<Users className="size-5" />}
                    label="Clientes"
                    value={customerCount}
                    hint="cadastrados na agenda"
                    loading={customersQuery.isLoading}
                    error={customersQuery.isError}
                    index={2}
                />
                <StatCard
                    to="/admin/servicos"
                    icon={<Scissors className="size-5" />}
                    label="Serviços"
                    value={activeServiceCount}
                    hint="ativos para agendamento"
                    loading={servicesQuery.isLoading}
                    error={servicesQuery.isError}
                    index={3}
                />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <QuickAction
                    to="/admin/agendamentos"
                    icon={<CalendarDays className="size-6" />}
                    title="Ver agendamentos"
                    description="Acompanhe, confirme e gerencie as solicitações do dia."
                    index={0}
                />
                <QuickAction
                    to="/admin/servicos"
                    icon={<Scissors className="size-6" />}
                    title="Gerenciar serviços"
                    description="Cadastre novos serviços e preços do estabelecimento."
                    index={1}
                />
                <QuickAction
                    to="/admin/relatorios"
                    icon={<ChartColumn className="size-6" />}
                    title="Ver relatórios"
                    description="Acompanhe horas e valor produzido por profissional."
                    index={2}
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
  index: number;
}> = ({ to, icon, label, value, hint, loading, error, index }) => (
    <Link
      to={to}
      className="animate-rise group rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm transition hover:border-zinc-300 hover:shadow-md active:scale-[0.99] md:p-5"
      style={{ animationDelay: `${Math.min(index, 5) * 55}ms` }}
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
            {error ? '—' : <AnimatedNumber value={value} />}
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
  index: number;
}> = ({ to, icon, title, description, index }) => (
    <Link
      to={to}
      className="animate-rise group flex items-start gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-zinc-300 hover:shadow-md active:scale-[0.99]"
      style={{ animationDelay: `${220 + Math.min(index, 5) * 55}ms` }}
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
