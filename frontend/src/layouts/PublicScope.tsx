import React, { useEffect } from 'react';
import { useParams, Outlet, useLocation } from 'react-router-dom';
import { useTenantBySlug } from '@/hooks/useTenant';
import { BookingProvider } from '@/contexts/BookingContext';
import { getAccessibleColorOnLight, getReadableTextColor } from '@/utils/color';
import { applyTenantFavicon } from '@/utils/favicon';
import { PublicHelpWidget } from '@/components/public/PublicHelpWidget';

export const PublicScope: React.FC = () => {
  const params = useParams<{ slug: string }>();
  const slug = params.slug as string;
  const location = useLocation();

  const { data: tenant, isLoading, error } = useTenantBySlug(slug);

  // Injeta variáveis de tema (white-label) quando o tenant carrega.
  useEffect(() => {
    if (!tenant) return;
    const root = document.documentElement;
    root.style.setProperty('--primary-color', tenant.primaryColor || '#15803d');
    root.style.setProperty('--secondary-color', '#1e293b');
  }, [tenant]);

  // O favicon das páginas públicas acompanha a identidade do estabelecimento.
  useEffect(() => {
    if (!tenant) return;
    return applyTenantFavicon(tenant);
  }, [tenant]);

  useEffect(() => {
    return () => {
      document.documentElement.style.setProperty('--primary-color', '#15803d');
    };
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-base text-zinc-600">Carregando estabelecimento...</p>
      </div>
    );
  }

  if (error || !tenant) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <p className="text-base font-semibold text-red-600">
          Estabelecimento não encontrado ou indisponível.
        </p>
        <p className="mt-2 text-sm text-zinc-600">
          Verifique o endereço digitado e tente novamente.
        </p>
      </div>
    );
  }

  return (
    <BookingProvider tenant={tenant} slug={slug}>
      <div
        key={location.pathname}
        className="animate-page"
        style={
          {
            '--primary-contrast': getReadableTextColor(tenant.primaryColor),
            '--primary-accessible': getAccessibleColorOnLight(tenant.primaryColor),
          } as React.CSSProperties
        }
      >
        <Outlet />
      </div>
      <PublicHelpWidget />
    </BookingProvider>
  );
};
