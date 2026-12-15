import React from 'react';
import { Phone } from 'lucide-react';
import type { TenantPublicData } from '@/types';
import { BrandMark } from '@/components/ui/BrandMark';
import { DEFAULT_TZ, todayInTimeZone } from '@/utils/timezone';
import { maskPhone } from '@/utils/format';

export const PublicHeader: React.FC<{ tenant: TenantPublicData }> = ({ tenant }) => {
    const bookingOpen =
        tenant.publicBookingUntil >= todayInTimeZone(tenant.timezone || DEFAULT_TZ);

    return (
        <header className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
                {tenant.logoUrl ? (
                    <img
                        src={tenant.logoUrl}
                        alt={tenant.name}
                        className="size-12 rounded-2xl object-cover"
                    />
                ) : (
                    <BrandMark color={tenant.primaryColor} />
                )}
                <div className="min-w-0">
                    <div className="flex items-center gap-2">
                        <h1 className="truncate text-lg font-bold tracking-tight text-zinc-950">
                            {tenant.name}
                        </h1>
                        <span className="size-2 rounded-full bg-emerald-500" />
                    </div>
                    {tenant.phone && (
                        <p className="mt-1 flex items-center gap-1.5 text-sm text-zinc-600">
                            <Phone className="size-4 shrink-0" /> {maskPhone(tenant.phone)}
                        </p>
                    )}
                </div>
            </div>
            {bookingOpen && (
                <span className="shrink-0 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold tracking-wide text-emerald-700">
                    AGENDE ONLINE
                </span>
            )}
        </header>
    );
};
