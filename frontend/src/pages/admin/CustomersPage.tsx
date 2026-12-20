import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronRight, Contact, MessageCircle, Search } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { CustomerDetailsDialog } from '@/components/admin/CustomerDetailsDialog';
import { CustomerWhatsAppDialog } from '@/components/admin/CustomerWhatsAppDialog';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { fetchAdminCustomers } from '@/services/customers';
import { fetchTenantSettings } from '@/services/tenantSettings';
import { AdminCustomer } from '@/types';
import { formatPhoneDisplay } from '@/utils/format';
import {
    CUSTOMER_FILTERS,
    CustomerFilter,
    getCustomerSummary,
    matchesCustomerFilter,
} from '@/utils/customerCrm';
import { DEFAULT_TZ } from '@/utils/timezone';

export const CustomersPage: React.FC = () => {
    const { user } = useAuth();
    const [term, setTerm] = useState('');
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState<CustomerFilter>('all');
    const [detailsCustomer, setDetailsCustomer] = useState<AdminCustomer | null>(null);
    const [whatsAppCustomer, setWhatsAppCustomer] = useState<AdminCustomer | null>(null);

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
        () => customers.filter((customer) => matchesCustomerFilter(customer, filter)),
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
                    Toque em um cliente para ver o histórico completo. Use o WhatsApp para
                    retomar o contato com uma mensagem pronta.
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
                {CUSTOMER_FILTERS.map((option) => (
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
                <p className="py-10 text-center text-base text-zinc-500">
                    Carregando clientes...
                </p>
            ) : error ? (
                <p className="py-10 text-center text-base text-red-600">
                    Falha ao carregar os clientes.
                </p>
            ) : customers.length === 0 ? (
                <div className="mx-auto max-w-sm rounded-3xl border border-dashed border-zinc-300 bg-white p-8 text-center">
                    <Contact className="mx-auto size-9 text-zinc-300" />
                    <p className="mt-3 text-base font-semibold text-zinc-700">
                        Nenhum cliente encontrado
                    </p>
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
                    <Button
                        variant="outline"
                        size="sm"
                        className="mt-4"
                        onClick={() => setFilter('all')}
                    >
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
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <button
                                    type="button"
                                    onClick={() => setDetailsCustomer(customer)}
                                    aria-label={`Ver detalhes de ${customer.name}`}
                                    className="flex min-w-0 flex-1 items-center gap-3 rounded-xl text-left outline-none transition hover:opacity-80 focus-visible:ring-2 focus-visible:ring-zinc-300"
                                >
                                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-base font-bold text-white">
                                        {customer.name.charAt(0).toUpperCase()}
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-base font-semibold text-zinc-900">
                                            {customer.name}
                                        </span>
                                        <span className="block text-sm text-zinc-600">
                                            {formatPhoneDisplay(customer.phone)}
                                        </span>
                                        <span className="mt-1 block text-xs text-zinc-500">
                                            {getCustomerSummary(customer, timezone)}
                                        </span>
                                    </span>
                                    <ChevronRight
                                        className="size-4 shrink-0 text-zinc-400"
                                        aria-hidden="true"
                                    />
                                </button>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    className="w-full sm:w-auto"
                                    aria-label={`Chamar ${customer.name} no WhatsApp`}
                                    onClick={() => setWhatsAppCustomer(customer)}
                                >
                                    <MessageCircle className="size-4" />
                                    WhatsApp
                                </Button>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {detailsCustomer && (
                <CustomerDetailsDialog
                    key={detailsCustomer.id}
                    customer={detailsCustomer}
                    timezone={timezone}
                    onClose={() => setDetailsCustomer(null)}
                    onWhatsApp={() => {
                        const customer = detailsCustomer;
                        setDetailsCustomer(null);
                        if (customer) setWhatsAppCustomer(customer);
                    }}
                />
            )}

            {whatsAppCustomer && (
                <CustomerWhatsAppDialog
                    key={whatsAppCustomer.id}
                    customer={whatsAppCustomer}
                    tenantName={settings?.tenant.name || 'seu estabelecimento'}
                    timezone={timezone}
                    senderName={user?.name || 'Equipe'}
                    onClose={() => setWhatsAppCustomer(null)}
                />
            )}
        </div>
    );
};
