import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, UserRound } from 'lucide-react';
import toast from 'react-hot-toast';
import { useBooking } from '@/contexts/BookingContext';
import { PublicHeader } from '@/components/public/PublicHeader';
import { PublicFooter } from '@/components/public/PublicFooter';
import { BookingSteps } from '@/components/public/BookingSteps';
import { Input } from '@/components/ui/Input';
import { PhoneInput } from '@/components/ui/PhoneInput';
import { Button } from '@/components/ui/Button';
import { formatCurrency, formatDateBR } from '@/utils/format';
import { DEFAULT_TZ, zonedToUtcIso } from '@/utils/timezone';
import { createPublicAppointment } from '@/services/appointments';

export const CustomerDataPage: React.FC = () => {
  const {
    tenant,
    slug,
    service,
    professional,
    date,
    time,
    customer,
    setCustomer,
    setConfirmation,
  } = useBooking();
  const navigate = useNavigate();

  const [digitPhone, setDigitPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorField, setErrorField] = useState<string | null>(null);

  // Prevê saída caso os dados essenciais não estejam completos.
  useEffect(() => {
    if (!service) {
      navigate(`/${slug}/agendar/servicos`, { replace: true });
    } else if (!professional) {
      navigate(`/${slug}/agendar/profissional`, { replace: true });
    } else if (!time) {
      navigate(`/${slug}/agendar/horario`, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!tenant || !service || !professional || !date || !time) return null;

  const summaryRows = [
    { label: 'Serviço', value: service.name },
    { label: 'Profissional', value: professional.name },
    {
      label: 'Duração',
      value: `${service.durationMinutes} min`,
    },
    { label: 'Preço', value: formatCurrency(service.price) },
    {
      label: 'Data e hora',
      value: `${formatDateBR(date)} às ${time}`,
    },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!digitPhone.length || digitPhone.length < 10) {
      setErrorField('Informe um telefone com DDD válido.');
      return;
    }

    try {
      setSubmitting(true);
      setErrorField(null);

      // O horário escolhido é o relógio local do estabelecimento: convertemos
      // para o instante UTC correspondente usando o fuso do tenant, sem depender
      // do fuso do navegador (o agendamento é armazenado em UTC).
      const startTimeIso = zonedToUtcIso(date, time, tenant.timezone || DEFAULT_TZ);

      await createPublicAppointment(slug, {
        serviceId: service!.id,
        professionalId: professional!.id,
        startTime: startTimeIso,
        customer: {
          name: customer.name,
          phone: digitPhone,
        },
      });

      setConfirmation({
        serviceName: service!.name,
        professionalName: professional!.name,
        dateTimeLabel: `${formatDateBR(date)} às ${time}`,
        customerName: customer.name,
        tenantPhone: tenant.phone,
        status: 'PENDENTE',
        serviceId: service!.id,
      });

      navigate(`/${slug}/agendar/confirmacao`, { replace: true });
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: { message?: string } } } })?.response
        ?.data?.error?.message;
      toast.error(msg || 'Falha ao solicitar o agendamento.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="mx-auto w-full max-w-[520px] px-5 py-6">
        <PublicHeader tenant={tenant} />

        <div className="animate-rise mt-7">
          <BookingSteps
            steps={['Serviço', 'Profissional', 'Horário', 'Dados', 'Confirmar']}
            activeIndex={3}
            tenantColor={tenant.primaryColor}
          />
          <h2 className="text-3xl font-bold leading-tight tracking-tight text-zinc-950">
            Seus dados
          </h2>
          <p className="mt-2 text-base text-zinc-600">
            Sem cadastro. Apenas para a confirmação do horário.
          </p>
        </div>

        <div
          className="animate-rise mt-5 divide-y divide-zinc-100 rounded-2xl border border-zinc-200 bg-white"
          style={{ animationDelay: '80ms' }}
        >
          {summaryRows.map((row, index) => (
            <div
              key={row.label}
              className="animate-rise flex justify-between gap-3 px-4 py-3.5"
              style={{ animationDelay: `${Math.min(index, 5) * 40}ms` }}
            >
              <span className="text-sm text-zinc-600">{row.label}</span>
              <strong className="text-right text-sm text-zinc-900">{row.value}</strong>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleSubmit}
          className="animate-rise mt-5 space-y-4"
          style={{ animationDelay: '160ms' }}
        >
          <Input
            label="Nome completo"
            required
            placeholder="Como podemos te chamar?"
            value={customer.name}
            leftIcon={<UserRound className="size-4" />}
            onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
          />
          <PhoneInput
            value={customer.phone}
            onChange={(masked, digits) => {
              setDigitPhone(digits);
              setCustomer({ ...customer, phone: masked });
            }}
            error={errorField || undefined}
          />

          <div className="flex items-center justify-between gap-3 pt-2">
            <Link
              to={`/${slug}/agendar/horario`}
              className="inline-flex min-h-11 items-center gap-1.5 text-base font-medium text-zinc-600 transition hover:text-zinc-800"
            >
              <ArrowLeft className="size-5" /> Voltar
            </Link>
            <Button type="submit" disabled={submitting || !customer.name.trim()}>
              <Check className="size-4" />
              {submitting ? 'Solicitando...' : 'Confirmar agendamento'}
            </Button>
          </div>
        </form>

        <PublicFooter />
      </div>
    </div>
  );
};
