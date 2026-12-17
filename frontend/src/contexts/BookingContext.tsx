import React, { createContext, useCallback, useContext, useState } from 'react';
import { PublicProfessional, Service, TenantPublicData } from '@/types';

export interface BookingConfirmation {
  serviceName: string;
  professionalName?: string | null;
  dateTimeLabel: string;
  customerName: string;
  tenantPhone?: string | null;
  status: 'PENDENTE' | 'CONFIRMADO';
  id?: string;
  serviceId?: string;
}

interface BookingContextData {
  tenant: TenantPublicData | null;
  slug: string;
  /** Datas/horários selecionados, persistidos entre os passos do fluxo. */
  service: Service | null;
  professional: PublicProfessional | null;
  date: string | null; // 'YYYY-MM-DD'
  time: string | null; // 'HH:mm'
  customer: { name: string; phone: string };
  confirmation: BookingConfirmation | null;
  setService: (service: Service) => void;
  setProfessional: (professional: PublicProfessional | null) => void;
  setDate: (date: string) => void;
  setTime: (time: string | null) => void;
  setCustomer: (customer: { name: string; phone: string }) => void;
  setConfirmation: (confirmation: BookingConfirmation) => void;
  reset: () => void;
}

const BookingContext = createContext<BookingContextData>({} as BookingContextData);

interface BookingProviderProps {
  tenant: TenantPublicData;
  slug: string;
  children: React.ReactNode;
}

export const BookingProvider: React.FC<BookingProviderProps> = ({ tenant, slug, children }) => {
  const [service, setServiceState] = useState<Service | null>(null);
  const [professional, setProfessionalState] = useState<PublicProfessional | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [customer, setCustomer] = useState({ name: '', phone: '' });
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(null);

  // Ao escolher um serviço diferente, inicia um novo fluxo (zera data/hora e
  // dados do serviço anterior), pois cada serviço possui seus próprios slots.
  const setService = useCallback((next: Service) => {
    setServiceState((prev) => {
      if (prev?.id !== next.id) {
        setProfessionalState(null);
        setDate(null);
        setTime(null);
        setCustomer({ name: '', phone: '' });
      }
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    setServiceState(null);
    setProfessionalState(null);
    setDate(null);
    setTime(null);
    setCustomer({ name: '', phone: '' });
    setConfirmation(null);
  }, []);

  const setProfessional = useCallback((next: PublicProfessional | null) => {
    setProfessionalState((prev) => {
      if (prev?.id !== next?.id) {
        setDate(null);
        setTime(null);
      }
      return next;
    });
  }, []);

  return (
    <BookingContext.Provider
      value={{
        tenant,
        slug,
        service,
        professional,
        date,
        time,
        customer,
        confirmation,
        setService,
        setProfessional,
        setDate,
        setTime,
        setCustomer,
        setConfirmation,
        reset,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
};

export const useBooking = () => useContext(BookingContext);
