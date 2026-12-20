import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  ChevronDown,
  MessageCircle,
  MessageCircleQuestion,
  X,
} from 'lucide-react';
import { useBooking } from '@/contexts/BookingContext';
import { usePublicContact } from '@/hooks/useTenant';
import { buildWhatsAppLink, maskPhone } from '@/utils/format';

interface Faq {
  question: string;
  answer: string;
}

export const PublicHelpWidget: React.FC = () => {
  const { tenant, slug, professional } = useBooking();
  const { data: contact } = usePublicContact(slug, professional?.id ?? null);
  const location = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  if (!tenant) return null;

  const contactName = contact?.name ?? professional?.name ?? 'a loja';
  const contactPhone = contact?.phone ?? tenant.phone ?? '';
  const isPrimary = contact?.isPrimary ?? !professional;
  const contactLabel = isPrimary
    ? 'Falar com a loja no WhatsApp'
    : `Falar com ${contactName} no WhatsApp`;
  const whatsappUrl = contactPhone
    ? buildWhatsAppLink(
        contactPhone,
        `Olá, ${contactName}! Estou com dúvida sobre o agendamento em ${tenant.name}.`,
      )
    : null;

  const faqs: Faq[] = [
    {
      question: 'Como funciona o agendamento?',
      answer:
        'Escolha o serviço, o profissional, o dia e o horário. Depois informe seu nome e WhatsApp para enviar a solicitação para a loja.',
    },
    {
      question: 'Como remarcar ou cancelar?',
      answer: `Fale com ${contactName} pelo WhatsApp e combine o melhor horário ou a forma de cancelar.`,
    },
    {
      question: 'Não recebi a confirmação do horário.',
      answer: `Confirme com ${contactName} pelo WhatsApp; informe o serviço, o dia e o horário escolhidos.`,
    },
  ];

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Ajuda"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="public-help-panel"
        className="animate-rise fixed bottom-5 right-4 z-30 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-zinc-900 p-3 text-sm font-semibold text-white shadow-lg shadow-zinc-900/20 transition hover:bg-zinc-800 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:ring-offset-2 sm:px-4"
        style={{ animationDelay: '160ms' }}
      >
        <MessageCircleQuestion className="size-5" />
        <span className="hidden sm:inline">Ajuda</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
          <div
            className="animate-overlay-in absolute inset-0 bg-zinc-950/45 backdrop-blur-[2px]"
            aria-hidden="true"
          />
          <section
            id="public-help-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="public-help-title"
            tabIndex={-1}
            className="animate-dialog-in relative z-10 flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
          >
            <header className="flex items-start justify-between gap-3 border-b border-zinc-100 px-5 py-4 sm:px-6">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-white">
                  <MessageCircleQuestion className="size-5" />
                </span>
                <div>
                  <h2 id="public-help-title" className="text-lg font-bold text-zinc-950">
                    Ajuda
                  </h2>
                  <p className="mt-0.5 text-sm text-zinc-600">
                    Dúvidas sobre o agendamento em {tenant.name}?
                  </p>
                </div>
              </div>
              <button
                type="button"
                autoFocus
                onClick={() => setOpen(false)}
                aria-label="Fechar ajuda"
                className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600 transition hover:bg-zinc-200 active:scale-95"
              >
                <X className="size-5" />
              </button>
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6">
              <div className="space-y-2">
                {faqs.map((faq) => (
                  <details
                    key={faq.question}
                    className="group rounded-2xl border border-zinc-200 bg-white"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-left text-sm font-semibold text-zinc-800 transition hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-300 [&::-webkit-details-marker]:hidden">
                      <span>{faq.question}</span>
                      <ChevronDown className="size-4 shrink-0 text-zinc-500 transition-transform group-open:rotate-180" />
                    </summary>
                    <p className="px-4 pb-4 text-sm leading-relaxed text-zinc-600">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>

              <div className="mt-5 rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
                <p className="text-sm text-zinc-600">
                  {isPrimary
                    ? 'Fale com o contato principal da loja.'
                    : `Fale com ${contactName}, o profissional que você selecionou.`}
                </p>
                {whatsappUrl ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 flex min-h-12 items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100 active:scale-[0.99]"
                  >
                    <MessageCircle className="size-5 shrink-0" />
                    <span className="min-w-0">
                      <span className="block">{contactLabel}</span>
                      <span className="block text-xs font-medium text-emerald-700">
                        {maskPhone(contactPhone)}
                      </span>
                    </span>
                  </a>
                ) : (
                  <p className="mt-3 text-sm text-zinc-500">
                    O contato pelo WhatsApp não está disponível no momento.
                  </p>
                )}
              </div>
            </div>
          </section>
        </div>
      )}
    </>
  );
};
