import React, { useEffect, useRef } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { CustomerHistory } from '@/components/admin/CustomerHistory';
import { useAnimatedClose } from '@/hooks/useAnimatedClose';
import { AdminCustomer } from '@/types';
import { formatDateBR, formatPhoneDisplay } from '@/utils/format';
import { zonedDateAndTime } from '@/utils/timezone';

interface CustomerDetailsDialogProps {
    customer: AdminCustomer;
    timezone: string;
    onClose: () => void;
    onWhatsApp: () => void;
}

export const CustomerDetailsDialog: React.FC<CustomerDetailsDialogProps> = ({
    customer,
    timezone,
    onClose,
    onWhatsApp,
}) => {
    const { isClosing, requestClose } = useAnimatedClose(onClose);
    const dialogRef = useRef<HTMLElement>(null);
    const createdAt = zonedDateAndTime(customer.createdAt, timezone);

    useEffect(() => {
        dialogRef.current?.focus();
    }, []);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') requestClose();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [requestClose]);

    return (
        <div
            className={`fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/50 p-0 sm:items-center sm:p-4 ${
                isClosing ? 'animate-overlay-out' : 'animate-overlay-in'
            }`}
        >
            <div className="absolute inset-0" aria-hidden="true" />
            <section
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="customer-details-title"
                tabIndex={-1}
                className={`relative z-10 flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl outline-none sm:rounded-3xl ${
                    isClosing ? 'animate-dialog-out' : 'animate-dialog-in'
                }`}
            >
                <header className="flex items-start justify-between gap-4 border-b border-zinc-100 px-5 py-4 sm:px-6">
                    <div className="flex min-w-0 items-center gap-3">
                        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-zinc-900 text-base font-bold text-white">
                            {customer.name.charAt(0).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
                                Detalhes do cliente
                            </p>
                            <h2
                                id="customer-details-title"
                                className="mt-0.5 truncate text-xl font-bold text-zinc-950"
                            >
                                {customer.name}
                            </h2>
                            <p className="mt-0.5 text-sm text-zinc-600">
                                {formatPhoneDisplay(customer.phone)} · cliente desde{' '}
                                {formatDateBR(createdAt.date)}
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={requestClose}
                        aria-label="Fechar"
                        className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600 transition hover:bg-zinc-200 active:scale-95"
                    >
                        <X className="size-5" />
                    </button>
                </header>

                <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6">
                    <CustomerHistory customer={customer} timezone={timezone} />
                    <p className="mt-3 text-xs leading-relaxed text-zinc-500">
                        Última visita e total de visitas consideram atendimentos concluídos. O
                        próximo agendamento considera pedidos pendentes ou confirmados a partir de
                        agora.
                    </p>
                </div>

                <footer className="flex flex-col-reverse gap-2 border-t border-zinc-100 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
                    <Button type="button" variant="outline" onClick={requestClose}>
                        Fechar
                    </Button>
                    <Button type="button" onClick={onWhatsApp}>
                        <MessageCircle className="size-4" />
                        Chamar no WhatsApp
                    </Button>
                </footer>
            </section>
        </div>
    );
};
