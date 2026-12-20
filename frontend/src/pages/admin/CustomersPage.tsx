import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Contact, MessageCircle, Search } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { CustomerWhatsAppDialog } from '@/components/admin/CustomerWhatsAppDialog';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { fetchAdminCustomers } from '@/services/customers';
import { fetchTenantSettings } from '@/services/tenantSettings';
import { AdminCustomer } from '@/types';
import { formatDateBR, formatPhoneDisplay } from '@/utils/format';
import { DEFAULT_TZ, zonedDateAndTime } from '@/utils/timezone';

type CustomerFilter = 'all' | 'return30' | 'return60' | 'return90' | 'upcoming' | 'never';

const FILTERS: Array<{ value: CustomerFilter; label: string }> = [
  { value: 'all', label: 'Todos' },
  { value: 'return30', label: 'Retorno 30+' },
  { value: 'return60', label: 'Retorno 60+' },
  { value: 'return90', label: 'Retorno 90+' },
  { value: 'upcoming', label: 'Com agendamento' },
  { value: 'never', label: 'Sem visita' },
];

function daysSince(iso: string): number {
  return Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000));
}

function daysSinceLabel(iso: string): string {
  const days = daysSince(iso);
  if (days === 0) return 'hoje';
  if (days === 1) return 'ontem';
  return `há ${days} dias`;
}

function matchesFilter(customer: AdminCustomer, filter: CustomerFilter): boolean {
  switch (filter) {
    case 'return30':
      return customer.lastVisitAt ? daysSince(customer.lastVisitAt) >= 30 : false;
    case 'return60':
      return customer.lastVisitAt ? daysSince(customer.lastVisitAt) >= 60 : false;
    case 'return90':
      return customer.lastVisitAt ? daysSince(customer.lastVisitAt) >= 90 : false;
    case 'upcoming':
      return Boolean(customer.nextAppointmentAt);
    case 'never':
      return !customer.lastVisitAt;
    default:
      return true;
  }
}

export const CustomersPage: React.FC = () => {
  const { user } = useAuth();
  const [term, setTerm] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<CustomerFilter>('all');
  const [selectedCustomer, setSelectedCustomer] = useState<AdminCustomer | null>(null);

  const { data: settings } = useQuery({
    queryKey: ['tenant-settings'],
    queryFn: fetchTenantSettings,
  });

  const {
    data: customers = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ['admin-customers', search],
    queryFn: () => fetchAdminCustomers(search || undefined),
  });

  const timezone = settings?.tenant.timezone || DEFAULT_TZ;
  const filteredCustomers = useMemo(
    () => customers.filter((customer) => matchesFilter(customer, filter)),
    [customers, filter],
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(term.trim());
  };

  return (
    <div className="max-w-3xl">
      <header className="animate-rise mb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
          Contatos
        </p>
        <h1 className="mt-1 text-3xl font-bold leading-tight tracking-tight text-zinc-950">
          Clientes
        </h1>
        <p className="mt-2 text-base text-zinc-600">
          Veja a última visita, quem está sem retorno e chame o cliente no WhatsApp com uma
          mensagem pronta.
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="animate-rise mb-4 flex items-end gap-2"
        style={{ animationDelay: '70ms' }}
      >
        <div className="flex-1">
          <Input
            label="Buscar"
            placeholder="Nome ou telefone"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
          />
        </div>
        <Button type="submit">
          <Search className="size-4" />
          Buscar
        </Button>
      </form>

      <div
        className="animate-rise mb-3 flex flex-wrap items-center gap-2"
        style={{ animationDelay: '110ms' }}
      >
        {FILTERS.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={filter === option.value}
            onClick={() => setFilter(option.value)}
            className={`inline-flex min-h-11 items-center justify-center rounded-full px-4 py-2 text-sm font-semibold transition active:scale-95 ${
              filter === option.value
                ? 'bg-zinc-900 text-white'
                : 'bg-white text-zinc-600 ring-1 ring-zinc-200 hover:bg-zinc-50'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {!isLoading && !error && customers.length > 0 && (
        <p className="animate-rise mb-3 text-sm text-zinc-500" aria-live="polite">
          Exibindo {filteredCustomers.length} de {customers.length} cliente
          {customers.length === 1 ? '' : 's'}.
        </p>
      )}

      {isLoading ? (
        <p className="py-10 text-center text-base text-zinc-500">Carregando clientes...</p>
      ) : error ? (
        <p className="py-10 text-center text-base text-red-600">Falha ao carregar os clientes.</p>
      ) : customers.length === 0 ? (
        <div className="mx-auto max-w-sm rounded-3xl border border-dashed border-zinc-300 bg-white p-8 text-center">
          <Contact className="mx-auto size-9 text-zinc-300" />
          <p className="mt-3 text-base font-semibold text-zinc-700">Nenhum cliente encontrado</p>
          <p className="mt-1 text-sm text-zinc-500">
            Ajuste a busca ou aguarde novos agendamentos.
          </p>
        </div>
      ) : filteredCustomers.length === 0 ? (
        <div className="mx-auto max-w-sm rounded-3xl border border-dashed border-zinc-300 bg-white p-8 text-center">
          <Contact className="mx-auto size-9 text-zinc-300" />
          <p className="mt-3 text-base font-semibold text-zinc-700">
            Nenhum cliente neste filtro
          </p>
          <p className="mt-1 text-sm text-zinc-500">
            Tente outro filtro ou volte para todos os clientes.
          </p>
          <Button variant="outline" size="sm" className="mt-4" onClick={() => setFilter('all')}>
            Ver todos
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredCustomers.map((customer, index) => (
            <article
              key={customer.id}
              className="animate-rise rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm"
              style={{ animationDelay: `${Math.min(index, 6) * 55}ms` }}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-base font-bold text-white">
                    {customer.name.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-base font-semibold text-zinc-900">
                      {customer.name}
                    </p>
                    <p className="text-sm text-zinc-600">
                      {formatPhoneDisplay(customer.phone)}
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-500">
                      Cliente desde{' '}
                      {formatDateBR(zonedDateAndTime(customer.createdAt, timezone).date)}
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="w-full sm:w-auto"
                  onClick={() => setSelectedCustomer(customer)}
                >
                  <MessageCircle className="size-4" />
                  WhatsApp
                </Button>
              </div>
              <CustomerHistory customer={customer} timezone={timezone} />
            </article>
          ))}
        </div>
      )}

      {selectedCustomer && (
        <CustomerWhatsAppDialog
          key={selectedCustomer.id}
          customer={selectedCustomer}
          tenantName={settings?.tenant.name || 'seu estabelecimento'}
          timezone={timezone}
          senderName={user?.name || 'Equipe'}
          onClose={() => setSelectedCustomer(null)}
        />
      )}
    </div>
  );
};

const CustomerHistory: React.FC<{ customer: AdminCustomer; timezone: string }> = ({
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
    <div className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-4">
      <CustomerInfo label="Última visita" value={lastVisitValue} hint={lastVisitHint} />
      <CustomerInfo label="Último atendimento" value={lastServiceValue} hint={lastServiceHint} />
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
