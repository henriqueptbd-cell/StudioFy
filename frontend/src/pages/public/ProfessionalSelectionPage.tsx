import React, { useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useBooking } from '@/contexts/BookingContext';
import { usePublicProfessionals } from '@/hooks/useTenant';
import { PublicHeader } from '@/components/public/PublicHeader';
import { ProfessionalCard } from '@/components/public/ProfessionalCard';
import { BookingSteps } from '@/components/public/BookingSteps';
import { PublicFooter } from '@/components/public/PublicFooter';
import { Button } from '@/components/ui/Button';

export const ProfessionalSelectionPage: React.FC = () => {
  const { tenant, slug, service, professional, setProfessional } = useBooking();
  const {
    data: professionals = [],
    isLoading,
    error,
    refetch,
  } = usePublicProfessionals(slug);

  useEffect(() => {
    if (
      !isLoading &&
      !error &&
      professional &&
      !professionals.some((item) => item.id === professional.id)
    ) {
      setProfessional(null);
    }
  }, [error, isLoading, professional, professionals, setProfessional]);

  if (!tenant) return null;
  if (!service) {
    return <Navigate to={`/${slug}/agendar/servicos`} replace />;
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="mx-auto w-full max-w-[520px] px-5 py-6">
        <PublicHeader tenant={tenant} />

        <div className="animate-rise mt-7">
          <BookingSteps
            steps={['Serviço', 'Profissional', 'Horário', 'Dados', 'Confirmar']}
            activeIndex={1}
            tenantColor={tenant.primaryColor}
          />
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
            Agende seu momento
          </p>
          <h2 className="mt-1 text-3xl font-bold leading-tight tracking-tight text-zinc-950">
            Escolha o profissional
          </h2>
          <p className="mt-2 text-sm text-zinc-600">
            {service.name} · {service.durationMinutes} min
          </p>
        </div>

        <div className="mt-4 space-y-3">
          {isLoading ? (
            <p className="text-sm text-zinc-500">Buscando profissionais disponíveis...</p>
          ) : error ? (
            <div className="rounded-2xl border border-zinc-200 bg-white p-4">
              <p className="text-base text-zinc-600">
                Não foi possível carregar os profissionais.
              </p>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="mt-2"
                onClick={() => void refetch()}
              >
                Tentar novamente
              </Button>
            </div>
          ) : professionals.length === 0 ? (
            <p className="rounded-2xl border border-zinc-200 bg-white p-4 text-base text-zinc-600">
              Este estabelecimento ainda não possui profissionais disponíveis para agendamento.
            </p>
          ) : (
            professionals.map((item, index) => (
              <div
                key={item.id}
                className="animate-rise"
                style={{ animationDelay: `${Math.min(index, 5) * 55}ms` }}
              >
                <ProfessionalCard
                  professional={item}
                  selected={professional?.id === item.id}
                  tenantColor={tenant.primaryColor}
                  onSelect={() => setProfessional(item)}
                />
              </div>
            ))
          )}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <Link
            to={`/${slug}/agendar/servicos`}
            className="inline-flex min-h-11 items-center gap-1.5 text-base font-medium text-zinc-600 transition hover:text-zinc-800"
          >
            <ArrowLeft className="size-5" /> Voltar
          </Link>
          {professional ? (
            <Link
              to={`/${slug}/agendar/horario`}
              className="animate-pop inline-flex h-12 items-center gap-2 rounded-2xl px-5 text-base font-semibold text-on-primary shadow-sm transition hover:opacity-90 active:scale-[0.98]"
              style={{
                backgroundColor: tenant.primaryColor || 'var(--primary-color)',
              }}
            >
              Continuar <ArrowRight className="size-4" />
            </Link>
          ) : (
            <Button type="button" disabled>
              Continuar
            </Button>
          )}
        </div>

        <PublicFooter />
      </div>
    </div>
  );
};
