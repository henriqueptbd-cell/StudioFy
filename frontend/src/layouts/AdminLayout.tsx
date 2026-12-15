import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, Link, useLocation } from 'react-router-dom';
import {
    ChartColumn,
    CalendarDays,
    Contact,
    LayoutDashboard,
    LogOut,
    Menu,
    Scissors,
    Settings,
    Users,
    X,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/utils/cn';
import { BrandMark } from '@/components/ui/BrandMark';
import { HelpWidget } from '@/components/admin/HelpWidget';

const NAV_ITEMS = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/agendamentos', label: 'Agendamentos', icon: CalendarDays },
    { to: '/admin/relatorios', label: 'Relatórios', icon: ChartColumn },
    { to: '/admin/servicos', label: 'Serviços', icon: Scissors },
    { to: '/admin/equipe', label: 'Equipe', icon: Users },
    { to: '/admin/clientes', label: 'Clientes', icon: Contact },
    { to: '/admin/configuracoes', label: 'Configurações', icon: Settings },
];

const ROLE_LABELS: Record<string, string> = {
    ADMIN: 'Administrador',
    PROFESSIONAL: 'Profissional',
};

export const AdminLayout: React.FC = () => {
    const { user } = useAuth();
    const location = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);

    // Fecha o menu e volta ao topo ao trocar de página — importante no celular.
    useEffect(() => {
        setMenuOpen(false);
        window.scrollTo(0, 0);
    }, [location.pathname]);

    useEffect(() => {
        if (!menuOpen) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setMenuOpen(false);
        };
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', onKeyDown);
        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [menuOpen]);

    return (
        <div className="flex min-h-screen bg-zinc-100">
            {/* Sidebar desktop */}
            <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col bg-white shadow-sm md:flex">
                <div className="flex items-center gap-3 border-b border-zinc-100 px-5 py-5">
                    <BrandMark small />
                    <div className="leading-tight">
                        <p className="text-base font-bold text-zinc-900">StudioFy</p>
                        <p className="text-xs text-zinc-500">Painel de gestão</p>
                    </div>
                </div>

                <nav className="flex-1 space-y-1 px-3 py-4">
                    <NavItems />
                </nav>

                <div className="border-t border-zinc-100 p-3">
                    <div className="mb-3 flex items-center gap-2 rounded-xl bg-zinc-50 px-3 py-2.5">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-sm font-bold text-white">
                            {user?.name?.charAt(0)?.toUpperCase() || 'A'}
                        </span>
                        <div className="min-w-0 leading-tight">
                            <p className="truncate text-sm font-semibold text-zinc-800">
                                {user?.name}
                            </p>
                            <p className="text-xs text-zinc-500">
                                {ROLE_LABELS[user?.role || ''] || user?.role}
                            </p>
                        </div>
                    </div>
                    <SignOutButton />
                </div>
            </aside>

            {/* Barra superior mobile */}
            <div className="md:hidden">
                <MobileToolbar menuOpen={menuOpen} onOpenMenu={() => setMenuOpen(true)} />
            </div>

            {/* Menu lateral mobile */}
            {menuOpen && (
                <div className="md:hidden">
                    <button
                        type="button"
                        aria-label="Fechar menu"
                        onClick={() => setMenuOpen(false)}
                        className="animate-overlay-in fixed inset-0 z-40 cursor-default bg-zinc-950/40"
                    />
                    <aside
                        id="admin-mobile-menu"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Menu do painel"
                        className="animate-drawer-in fixed inset-y-0 left-0 z-50 flex w-[min(20rem,86vw)] flex-col bg-white shadow-2xl"
                    >
                        <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-4">
                            <div className="flex items-center gap-2">
                                <BrandMark small />
                                <div className="leading-tight">
                                    <p className="text-base font-bold text-zinc-900">StudioFy</p>
                                    <p className="text-xs text-zinc-500">Painel de gestão</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setMenuOpen(false)}
                                aria-label="Fechar menu"
                                className="flex size-11 items-center justify-center rounded-xl bg-zinc-100 text-zinc-700 transition active:scale-95"
                            >
                                <X className="size-5" />
                            </button>
                        </div>

                        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
                            <NavItems onNavigate={() => setMenuOpen(false)} />
                        </nav>

                        <div className="border-t border-zinc-100 p-3">
                            <div className="mb-3 flex items-center gap-2 rounded-xl bg-zinc-50 px-3 py-2.5">
                                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-sm font-bold text-white">
                                    {user?.name?.charAt(0)?.toUpperCase() || 'A'}
                                </span>
                                <div className="min-w-0 leading-tight">
                                    <p className="truncate text-sm font-semibold text-zinc-800">
                                        {user?.name}
                                    </p>
                                    <p className="text-xs text-zinc-500">
                                        {ROLE_LABELS[user?.role || ''] || user?.role}
                                    </p>
                                </div>
                            </div>
                            <SignOutButton />
                        </div>
                    </aside>
                </div>
            )}

            {/* Conteúdo */}
            <main className="min-w-0 flex-1 md:ml-64">
                {/* pt-20 reserva o espaço da barra fixa no celular. */}
                <div className="px-4 pb-24 pt-20 md:px-8 md:pb-24 md:pt-8">
                    <div key={location.pathname} className="animate-page">
                        <Outlet />
                    </div>
                </div>
            </main>

            <HelpWidget />
        </div>
    );
};

const NavItems: React.FC<{ onNavigate?: () => void }> = ({ onNavigate }) => (
    <>
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
                key={to}
                to={to}
                onClick={onNavigate}
                className={({ isActive }) =>
                    cn(
                        'flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-300',
                        isActive
                            ? 'bg-zinc-900 text-white shadow-sm'
                            : 'text-zinc-600 hover:bg-zinc-100',
                    )
                }
            >
                <Icon className="size-5" />
                {label}
            </NavLink>
        ))}
    </>
);

const SignOutButton: React.FC = () => {
    const { signOut } = useAuth();
    return (
        <button
            onClick={signOut}
            className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-600 transition hover:bg-rose-50 hover:text-rose-600 active:scale-[0.99]"
        >
            <LogOut className="size-5" /> Sair
        </button>
    );
};

const MobileToolbar: React.FC<{ menuOpen: boolean; onOpenMenu: () => void }> = ({
    menuOpen,
    onOpenMenu,
}) => {
    const { signOut } = useAuth();
    return (
        <div className="fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-3 border-b border-zinc-200 bg-white/95 px-4 py-3 backdrop-blur">
            <div className="flex items-center gap-2">
                <button
                    type="button"
                    onClick={onOpenMenu}
                    aria-label="Abrir menu"
                    aria-expanded={menuOpen}
                    aria-controls="admin-mobile-menu"
                    className="flex size-11 items-center justify-center rounded-xl bg-zinc-100 text-zinc-700 transition active:scale-95"
                >
                    <Menu className="size-5" />
                </button>
                <Link to="/admin/dashboard" className="flex items-center gap-2">
                    <BrandMark small />
                    <span className="text-base font-bold text-zinc-900">StudioFy</span>
                </Link>
            </div>
            <button
                type="button"
                onClick={signOut}
                aria-label="Sair"
                className="flex size-11 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 transition active:scale-95"
            >
                <LogOut className="size-5" />
            </button>
        </div>
    );
};
