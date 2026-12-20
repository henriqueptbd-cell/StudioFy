import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarCheck2, MapPin, Clock } from 'lucide-react';
import { useBooking } from '@/contexts/BookingContext';
import { Button } from '@/components/ui/Button';
import { PublicHeader } from '@/components/public/PublicHeader';
import { PublicFooter } from '@/components/public/PublicFooter';
import { AmbientBackground } from '@/components/motion/AmbientBackground';

export const LandingPage: React.FC = () => {
    const { tenant, slug, reset } = useBooking();
    const navigate = useNavigate();

    // Começa um novo fluxo cada vez que o visitante volta para a vitrine.
    useEffect(() => {
        reset();
    }, [reset]);

    if (!tenant) return null;

    return (
        <div className="relative isolate min-h-screen overflow-hidden bg-zinc-50">
            <AmbientBackground />
            <div className="mx-auto w-full max-w-[520px] px-5 py-6">
                <PublicHeader tenant={tenant} />

                <section
                    className="animate-rise mt-10 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-zinc-100"
                    style={{ animationDelay: '80ms' }}
                >
                    <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-bold uppercase tracking-widest text-zinc-600">
                        Bem-vindo(a)
                    </span>
                    <h2 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-zinc-950">
                        Reserve seu horário
                        <span
                            className="text-primary-accessible block text-2xl leading-tight"
                        >
                            no melhor momento para você
                        </span>
                    </h2>
                    <p className="mt-4 text-base leading-7 text-zinc-600">
                        Escolha um serviço, o profissional, o dia e o horário disponível e
                        pronto. Sem cadastro — apenas seu nome e WhatsApp para a
                        confirmação.
                    </p>

                    <Button
                        fullWidth
                        size="lg"
                        className="mt-6"
                        onClick={() => navigate(`/${slug}/agendar/servicos`)}
                    >
                        <CalendarCheck2 className="size-4" />
                        Iniciar agendamento
                    </Button>
                </section>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="animate-rise" style={{ animationDelay: '140ms' }}>
                        <InfoCard icon={<Clock className="size-4" />} title="Rápido" text="Menos de 1 minuto" />
                    </div>
                    <div className="animate-rise" style={{ animationDelay: '200ms' }}>
                        <InfoCard icon={<CalendarCheck2 className="size-4" />} title="Sem cadastro" text="Só nome e WhatsApp" />
                    </div>
                    <div className="animate-rise" style={{ animationDelay: '260ms' }}>
                        <InfoCard icon={<MapPin className="size-4" />} title="Confirmação" text="Direto no WhatsApp" />
                    </div>
                </div>

                <PublicFooter />
            </div>
        </div>
    );
};

const InfoCard: React.FC<{
    icon: React.ReactNode;
    title: string;
    text: string;
}> = ({ icon, title, text }) => (
    <div className="rounded-2xl border border-zinc-200 bg-white/80 p-4">
        <span className="flex size-10 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600">
            {icon}
        </span>
        <p className="mt-3 text-base font-semibold text-zinc-900">{title}</p>
        <p className="mt-0.5 text-sm text-zinc-600">{text}</p>
    </div>
);
