import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Send, ArrowLeft, RotateCcw } from 'lucide-react';
import { useBooking } from '@/contexts/BookingContext';
import { usePublicContact } from '@/hooks/useTenant';
import { PublicFooter } from '@/components/public/PublicFooter';
import { Button } from '@/components/ui/Button';
import { BrandMark } from '@/components/ui/BrandMark';
import { ConfettiBurst } from '@/components/motion/ConfettiBurst';
import { buildWhatsAppLink } from '@/utils/format';

export const SuccessConfirmationPage: React.FC = () => {
    const { tenant, slug, professional, confirmation, reset } = useBooking();
    const { data: contact } = usePublicContact(slug, professional?.id ?? null);
    const navigate = useNavigate();

    if (!tenant || !confirmation) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-6 text-center">
                <p className="text-sm text-zinc-500">
                    Nenhuma solicitação de agendamento ativa.
                </p>
                <Button
                    className="mt-4"
                    size="sm"
                    onClick={() => navigate(`/${slug}`)}
                >
                    Voltar ao início
                </Button>
            </div>
        );
    }

    const professionalText = confirmation.professionalName
        ? ` com ${confirmation.professionalName}`
        : '';
    const waMessage =
        `Olá! Me chamo ${confirmation.customerName}. ` +
        `Acabei de solicitar um agendamento de ${confirmation.serviceName}${professionalText} ` +
        `para ${confirmation.dateTimeLabel}.`;
    const contactPhone = contact?.phone || confirmation.tenantPhone || tenant.phone || '';
    const waHref = buildWhatsAppLink(contactPhone, waMessage);
    const contactLabel = professional
        ? `Falar com ${contact?.name ?? confirmation.professionalName ?? 'o profissional'} no WhatsApp`
        : 'Falar com a loja no WhatsApp';

    const restart = () => {
        reset();
        navigate(`/${slug}`);
    };

    return (
        <div className="flex min-h-screen flex-col bg-zinc-50">
            <div className="mx-auto flex w-full max-w-[520px] flex-col px-5 py-6">
                <header className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <BrandMark color={tenant.primaryColor} small />
                        <div>
                            <p className="font-semibold text-zinc-900">{tenant.name}</p>
                            <p className="text-xs text-zinc-500">
                                Seu momento começa aqui
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={restart}
                        className="rounded-full border border-zinc-200 bg-white p-2 text-zinc-500 transition hover:bg-zinc-100"
                        aria-label="Voltar ao início"
                    >
                        <ArrowLeft className="size-4" />
                    </button>
                </header>

                <section className="relative my-auto mt-10 overflow-hidden rounded-3xl border border-zinc-200 bg-white p-6 text-center shadow-sm">
                    <ConfettiBurst />
                    <div className="relative mx-auto mb-5 flex size-16 items-center justify-center">
                        <span
                            aria-hidden="true"
                            className="motion-ring absolute inset-0 rounded-full"
                            style={{
                                borderColor: tenant.primaryColor || 'var(--primary-color)',
                            }}
                        />
                        <div
                            className="animate-check-pop flex size-16 items-center justify-center rounded-full text-on-primary"
                            style={{
                                backgroundColor: tenant.primaryColor || 'var(--primary-color)',
                            }}
                        >
                            <Check className="size-8" />
                        </div>
                    </div>
                    <span className="inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-bold tracking-widest text-amber-700">
                        {confirmation.status}
                    </span>
                    <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-zinc-950">
                        Agendamento solicitado!
                    </h1>
                    <p className="mt-2 text-base leading-7 text-zinc-600">
                        Avisaremos você assim que o estabelecimento confirmar o seu
                        horário.
                    </p>

                    <div
                        className="animate-rise mt-6 divide-y divide-zinc-100 rounded-2xl bg-zinc-50 text-left"
                        style={{ animationDelay: '120ms' }}
                    >
                        <DetailRow label="Serviço" value={confirmation.serviceName} />
                        {confirmation.professionalName && (
                            <DetailRow label="Profissional" value={confirmation.professionalName} />
                        )}
                        <DetailRow label="Data e hora" value={confirmation.dateTimeLabel} />
                        <DetailRow label="Cliente" value={confirmation.customerName} />
                    </div>

                    <a
                        href={waHref}
                        target="_blank"
                        rel="noreferrer"
                        className="animate-rise mt-6 flex h-14 items-center justify-center gap-2 rounded-2xl text-base font-semibold text-on-primary shadow-sm transition hover:opacity-90 active:scale-[0.98]"
                        style={{
                            backgroundColor: tenant.primaryColor || 'var(--primary-color)',
                            animationDelay: '220ms',
                        }}
                    >
                        <Send className="size-4" /> {contactLabel}
                    </a>

                    <Button
                        variant="ghost"
                        size="sm"
                        className="mt-3 w-full"
                        onClick={restart}
                    >
                        <RotateCcw className="size-3.5" /> Fazer um novo agendamento
                    </Button>
                </section>

                <PublicFooter />
            </div>
        </div>
    );
};

const DetailRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
    <div className="flex justify-between gap-3 p-4">
        <span className="text-sm text-zinc-600">{label}</span>
        <strong className="text-right text-sm text-zinc-900">{value}</strong>
    </div>
);
