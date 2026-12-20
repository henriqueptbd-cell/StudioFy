import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ChevronLeft } from 'lucide-react';
import { useBooking } from '@/contexts/BookingContext';
import { usePublicSlots } from '@/hooks/useTenant';
import { PublicHeader } from '@/components/public/PublicHeader';
import { DatePickerHorizontal } from '@/components/public/DatePickerHorizontal';
import { SlotGrid } from '@/components/public/SlotGrid';
import { BookingSteps } from '@/components/public/BookingSteps';
import { PublicFooter } from '@/components/public/PublicFooter';
import { DEFAULT_TZ, todayInTimeZone } from '@/utils/timezone';

export const SlotSelectionPage: React.FC = () => {
  const { tenant, slug, service, professional, date, time, setDate, setTime } = useBooking();
  const timezone = tenant?.timezone || DEFAULT_TZ;
  const today = todayInTimeZone(timezone);
  const publicBookingUntil = tenant?.publicBookingUntil || today;
  const hasPublicDates = publicBookingUntil >= today;
  const effectiveDate =
    hasPublicDates && date && date >= today && date <= publicBookingUntil
      ? date
      : hasPublicDates
        ? today
        : '';

  useEffect(() => {
    if (!tenant) return;
    if (!hasPublicDates) {
      if (date) {
        setDate('');
        setTime(null);
      }
      return;
    }
    if (!date || date < today || date > publicBookingUntil) {
      setDate(today);
      setTime(null);
    }
  }, [date, hasPublicDates, publicBookingUntil, setDate, setTime, tenant, today]);

  const { data: slotHit, isLoading } = usePublicSlots(
    slug,
    effectiveDate,
    service?.id || '',
    professional?.id || null,
  );

  if (!tenant) return null;
  if (!service) {
    return (
      <NoSelectionMessage
        title="Nenhum serviço selecionado"
        description={`Por favor, escolha um serviço em ${tenant.name} para continuar.`}
        linkTo={`/${slug}/agendar/servicos`}
        linkLabel="Escolher serviço"
        tenantColor={tenant.primaryColor}
      />
    );
  }
  if (!professional) {
    return (
      <NoSelectionMessage
        title="Nenhum profissional selecionado"
        description="Escolha quem vai te atender para ver os horários disponíveis."
        linkTo={`/${slug}/agendar/profissional`}
        linkLabel="Escolher profissional"
        tenantColor={tenant.primaryColor}
      />
    );
  }

  const slots = slotHit?.availableSlots ?? [];

  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="mx-auto w-full max-w-[520px] px-5 py-6">
        <PublicHeader tenant={tenant} />

        <div className="animate-rise mt-7">
          <BookingSteps
            steps={['Serviço', 'Profissional', 'Horário', 'Dados', 'Confirmar']}
            activeIndex={2}
            tenantColor={tenant.primaryColor}
          />
          <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-zinc-950">Data e horário</h2>
          </div>
          <p className="mt-1 text-sm text-zinc-600">
            {service.name} · {service.durationMinutes} min · com {professional.name}
          </p>
        </div>

        <div className="animate-rise mt-4" style={{ animationDelay: '90ms' }}>
          <DatePickerHorizontal
            selectedDate={effectiveDate}
            tenantColor={tenant.primaryColor}
            timezone={timezone}
            publicBookingUntil={publicBookingUntil}
            onSelect={(d) => {
              setDate(d);
              setTime(null);
            }}
          />
        </div>

        <div className="animate-rise mt-5" style={{ animationDelay: '150ms' }}>
          <p className="mb-2 text-sm font-semibold text-zinc-700">Horários disponíveis</p>
          <SlotGrid
            slots={slots}
            loading={isLoading}
            selectedTime={time}
            tenantColor={tenant.primaryColor}
            onSelect={setTime}
          />
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <Link
            to={`/${slug}/agendar/profissional`}
            className="inline-flex min-h-11 items-center gap-1.5 text-base font-medium text-zinc-600 transition hover:text-zinc-800"
          >
            <ArrowLeft className="size-5" /> Voltar
          </Link>
          {time ? (
            <Link
              to={`/${slug}/agendar/dados`}
              className="animate-pop inline-flex h-12 items-center gap-2 rounded-2xl px-5 text-base font-semibold text-on-primary shadow-sm transition hover:opacity-90 active:scale-[0.98]"
              style={{
                backgroundColor: tenant.primaryColor || 'var(--primary-color)',
              }}
            >
              Continuar <ArrowRight className="size-4" />
            </Link>
          ) : (
            <ArrowHint />
          )}
        </div>

        <PublicFooter />
      </div>
    </div>
  );
};

const ArrowHint: React.FC = () => (
  <span className="inline-flex items-center gap-1 text-sm text-zinc-500">
    <ChevronLeft className="size-4" /> Selecione um horário acima
  </span>
);

const NoSelectionMessage: React.FC<{
  title: string;
  description: string;
  linkTo: string;
  linkLabel: string;
  tenantColor?: string | null;
}> = ({ title, description, linkTo, linkLabel, tenantColor }) => (
  <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-6">
    <div className="w-full max-w-xs rounded-3xl border border-zinc-200 bg-white p-6 text-center">
      <p className="text-base font-semibold text-zinc-800">{title}</p>
      <p className="mt-1 text-sm text-zinc-600">{description}</p>
      <Link
        to={linkTo}
        className="mt-4 inline-flex h-12 items-center justify-center rounded-xl px-4 text-base font-semibold text-on-primary"
        style={{ backgroundColor: tenantColor || '#15803d' }}
      >
        {linkLabel}
      </Link>
    </div>
  </div>
);
