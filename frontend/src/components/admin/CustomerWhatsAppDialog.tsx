import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Send, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useAnimatedClose } from '@/hooks/useAnimatedClose';
import { AdminCustomer } from '@/types';
import { buildWhatsAppLink, formatDateBR, formatPhoneDisplay } from '@/utils/format';
import { zonedDateAndTime } from '@/utils/timezone';

type TemplateId = 'retorno' | 'convite' | 'pos' | 'lembrete';

interface MessageTemplate {
    id: TemplateId;
    label: string;
    text: string;
}

interface CustomerWhatsAppDialogProps {
    customer: AdminCustomer;
    tenantName: string;
    timezone: string;
    senderName: string;
    onClose: () => void;
}

/** Compõe a mensagem de WhatsApp e mantém o envio manual, sem disparo automático. */
export const CustomerWhatsAppDialog: React.FC<CustomerWhatsAppDialogProps> = ({
    customer,
    tenantName,
    timezone,
    senderName,
    onClose,
}) => {
    const { isClosing, requestClose } = useAnimatedClose(onClose);
    const dialogRef = useRef<HTMLElement>(null);
    const customerFirstName = customer.name.trim().split(/\s+/)[0] || customer.name;
    const senderLabel = senderName.trim() || 'Equipe';
    const lastVisit = customer.lastVisitAt
        ? zonedDateAndTime(customer.lastVisitAt, timezone)
        : null;
    const nextVisit = customer.nextAppointmentAt
        ? zonedDateAndTime(customer.nextAppointmentAt, timezone)
        : null;
    const lastVisitLabel = lastVisit ? formatDateBR(lastVisit.date) : null;
    const nextAppointmentLabel = nextVisit
        ? `${formatDateBR(nextVisit.date)} às ${nextVisit.time}`
        : null;
    const nextServiceLabel = customer.nextServiceName ? ` de ${customer.nextServiceName}` : '';

    const templates = useMemo<MessageTemplate[]>(() => {
        const list: MessageTemplate[] = [];
        if (lastVisitLabel) {
            list.push({
                id: 'retorno',
                label: 'Retorno',
                text: `Olá, ${customerFirstName}! Aqui é ${senderLabel}, do ${tenantName}. Faz algum tempo desde seu último atendimento. Vamos agendar seu próximo? Tenho horários esta semana.`,
            });
        }
        if (nextAppointmentLabel) {
            list.push({
                id: 'lembrete',
                label: 'Lembrete',
                text: `Olá, ${customerFirstName}! Aqui é ${senderLabel}, do ${tenantName}. Seu horário${nextServiceLabel} está marcado para ${nextAppointmentLabel}. Pode confirmar por aqui?`,
            });
        }
        list.push({
            id: 'convite',
            label: 'Convite',
            text: `Olá, ${customerFirstName}! Aqui é ${senderLabel}, do ${tenantName}. Estou com horários abertos esta semana. Quer que eu te ajude a reservar?`,
        });
        if (lastVisitLabel) {
            list.push({
                id: 'pos',
                label: 'Pós-atendimento',
                text: `Olá, ${customerFirstName}! Aqui é ${senderLabel}, do ${tenantName}. Foi ótimo te atender hoje. Se quiser já deixar o próximo horário marcado, me chama por aqui.`,
            });
        }
        return list;
    }, [customerFirstName, lastVisitLabel, nextAppointmentLabel, nextServiceLabel, senderLabel, tenantName]);

    const defaultTemplate: TemplateId = nextAppointmentLabel
        ? 'lembrete'
        : lastVisitLabel
          ? 'retorno'
          : 'convite';
    const [selectedTemplate, setSelectedTemplate] = useState<TemplateId>(defaultTemplate);
    const [message, setMessage] = useState(
        () => templates.find((template) => template.id === defaultTemplate)?.text ?? '',
    );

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

    const selectTemplate = (template: MessageTemplate) => {
        setSelectedTemplate(template.id);
        setMessage(template.text);
    };

    const canSend = Boolean(message.trim());
    const whatsappHref = buildWhatsAppLink(customer.phone, message.trim() || undefined);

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
                aria-labelledby="customer-whatsapp-title"
                tabIndex={-1}
                className={`relative z-10 flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl outline-none sm:rounded-3xl ${
                    isClosing ? 'animate-dialog-out' : 'animate-dialog-in'
                }`}
            >
                <header className="flex items-start justify-between gap-4 border-b border-zinc-100 px-5 py-4 sm:px-6">
                    <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
                            WhatsApp
                        </p>
                        <h2
                            id="customer-whatsapp-title"
                            className="mt-1 truncate text-xl font-bold text-zinc-950"
                        >
                            Chamar {customer.name}
                        </h2>
                        <p className="mt-0.5 text-sm text-zinc-600">
                            {formatPhoneDisplay(customer.phone)}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                            <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs text-zinc-600">
                                {lastVisitLabel
                                    ? `Última visita: ${lastVisitLabel}`
                                    : 'Sem visita concluída'}
                            </span>
                            {nextAppointmentLabel && (
                                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs text-emerald-700">
                                    Próximo: {nextAppointmentLabel}
                                </span>
                            )}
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
                    <div>
                        <p className="mb-2 text-xs font-semibold text-zinc-600">Mensagem pronta</p>
                        <div className="flex flex-wrap gap-2">
                            {templates.map((template) => (
                                <button
                                    key={template.id}
                                    type="button"
                                    onClick={() => selectTemplate(template)}
                                    aria-pressed={selectedTemplate === template.id}
                                    className={`inline-flex min-h-11 items-center rounded-full px-3.5 py-2 text-sm font-semibold transition active:scale-95 ${
                                        selectedTemplate === template.id
                                            ? 'bg-zinc-900 text-white'
                                            : 'bg-white text-zinc-600 ring-1 ring-zinc-200 hover:bg-zinc-50'
                                    }`}
                                >
                                    {template.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <label className="mt-4 block">
                        <span className="mb-1.5 block text-sm font-semibold text-zinc-700">
                            Mensagem
                        </span>
                        <textarea
                            value={message}
                            onChange={(event) => setMessage(event.target.value)}
                            rows={5}
                            className="w-full rounded-2xl border border-zinc-200 bg-white px-3.5 py-3 text-base leading-relaxed text-zinc-800 outline-none transition-colors focus:border-zinc-500"
                        />
                    </label>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-500">
                        O WhatsApp abre com a mensagem pronta. Você pode revisar e editar antes de
                        enviar; nada é enviado automaticamente.
                    </p>
                </div>

                <footer className="flex flex-col-reverse gap-2 border-t border-zinc-100 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
                    <Button type="button" variant="outline" onClick={requestClose}>
                        Cancelar
                    </Button>
                    <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(event) => {
                            if (!canSend) {
                                event.preventDefault();
                                return;
                            }
                            requestClose();
                        }}
                        aria-disabled={!canSend}
                        className={`inline-flex h-12 items-center justify-center gap-2 rounded-2xl px-5 text-base font-semibold shadow-sm transition hover:opacity-90 active:scale-[0.98] ${
                            canSend
                                ? 'bg-tenant-primary text-on-primary'
                                : 'pointer-events-none bg-zinc-300 text-zinc-500'
                        }`}
                    >
                        <Send className="size-4" /> Abrir WhatsApp
                    </a>
                </footer>
            </section>
        </div>
    );
};
