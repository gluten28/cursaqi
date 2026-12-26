import {
  Award,
  Bell,
  BookOpen,
  CheckCheck,
  Compass,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Link, useRouter } from '../lib/router';
import { SITE_CONFIG } from '../lib/supabase';
import { BrandLogo } from './BrandLogo';
import { SafeImage } from './SafeImage';

interface StudentLayoutProps {
  children: React.ReactNode;
  title?: string;
}

export function StudentLayout({ children, title = 'Painel' }: StudentLayoutProps) {
  const { path, navigate } = useRouter();
  const { user, logout, setCookieModalOpen, notifications, markNotificationRead, markAllNotificationsRead } =
    useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    setSidebarOpen(false);
    setNotifOpen(false);
  }, [path]);

  const isAdmin = user.role === 'admin' || user.role === 'instructor';
  const menuItems = [
    ...(isAdmin ? [{ label: 'Painel Admin', to: '/admin', icon: ShieldCheck }] : []),
    { label: 'Início', to: '/painel', icon: LayoutDashboard },
    { label: 'Cursos', to: '/cursos', icon: Compass },
    { label: 'Certificados', to: '/certificados', icon: Award },
    { label: 'Favoritos', to: '/favoritos', icon: Heart },
    { label: 'Conta', to: '/configuracoes', icon: Settings },
  ];

  const isItemActive = (to: string) =>
    path === to || (to === '/painel' && path === '/meus-cursos');

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-page text-ink flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:flex fixed top-0 bottom-0 left-0 z-40 w-64 flex-col bg-surface border-r border-border-default no-print">
        <div className="h-16 px-5 border-b border-border-default flex items-center shrink-0">
          <Link to="/">
            <BrandLogo subtitle="Área do Aluno" />
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isItemActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-primary/10 text-primary font-semibold'
                    : 'text-ink-secondary hover:bg-surface-muted hover:text-ink'
                }`}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-border-default shrink-0">
          <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg bg-surface-muted mb-2">
            <SafeImage
              src={user.avatarUrl}
              alt={user.name}
              className="w-8 h-8 rounded-full object-cover shrink-0 border border-border-default"
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-ink truncate">{user.name}</p>
              <p className="text-[11px] text-ink-tertiary truncate">{user.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-lg text-sm font-medium text-ink-secondary hover:bg-danger/10 hover:text-danger transition-colors whitespace-nowrap"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Sair</span>
          </button>
        </div>
      </aside>

      {/* Mobile / Tablet Hamburger Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-ink/45 backdrop-blur-xs no-print"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="fixed top-0 bottom-0 left-0 w-72 max-w-[85vw] bg-surface border-r border-border-default shadow-xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-16 px-4 border-b border-border-default flex items-center justify-between shrink-0">
              <Link to="/" onClick={() => setSidebarOpen(false)}>
                <BrandLogo subtitle="Área do Aluno" size="sm" />
              </Link>
              <button
                type="button"
                aria-label="Fechar menu"
                onClick={() => setSidebarOpen(false)}
                className="p-2 rounded-lg text-ink-secondary hover:bg-surface-muted"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const active = isItemActive(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-primary/10 text-primary font-semibold'
                        : 'text-ink-secondary hover:bg-surface-muted hover:text-ink'
                    }`}
                  >
                    <Icon className="w-[18px] h-[18px] shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="p-3 border-t border-border-default space-y-2">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium text-danger bg-danger/5 hover:bg-danger/10 transition-colors"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>Sair</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Content Shell */}
      <div className="flex-1 min-w-0 lg:pl-64 flex flex-col">
        {/* Fixed Top Navbar */}
        <header className="fixed top-0 left-0 right-0 lg:left-64 z-30 h-16 bg-surface/95 backdrop-blur-md border-b border-border-default no-print">
          <div className="h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                aria-label="Abrir menu"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-border-default text-ink hover:bg-surface-muted shrink-0"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="lg:hidden shrink-0">
                <BrandLogo size="sm" showText={false} />
              </div>
              <h1 className="font-display text-base sm:text-lg font-bold text-ink truncate">
                {title}
              </h1>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0 relative">
              <button
                type="button"
                aria-label="Notificações"
                onClick={() => setNotifOpen((v) => !v)}
                className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg border border-border-default bg-surface hover:bg-surface-muted text-ink transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-danger text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div
                  role="dialog"
                  aria-label="Centro de Notificações"
                  className="absolute right-0 top-12 w-80 max-w-[90vw] bg-surface border border-border-default rounded-xl shadow-xl overflow-hidden z-50"
                >
                  <div className="px-4 py-3 border-b border-border-default flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-ink">
                      Notificações
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        <span>Ler todas</span>
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-border-subtle">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-xs text-ink-secondary text-center">
                        Sem notificações de momento.
                      </p>
                    ) : (
                      notifications.slice(0, 8).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            markNotificationRead(n.id);
                            setNotifOpen(false);
                            if (n.link) navigate(n.link);
                          }}
                          className={`w-full text-left px-4 py-3 hover:bg-surface-muted transition-colors ${
                            n.read ? 'opacity-70' : 'bg-light-primary-container/30'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-bold text-ink truncate">{n.title}</p>
                            <span className="text-[10px] text-ink-tertiary shrink-0">
                              {n.createdAt}
                            </span>
                          </div>
                          <p className="text-xs text-ink-secondary mt-0.5 line-clamp-2">
                            {n.message}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}

              <Link
                to="/cursos"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-default bg-surface hover:bg-surface-muted text-xs font-semibold text-ink transition-colors whitespace-nowrap"
              >
                <BookOpen className="w-3.5 h-3.5 text-primary shrink-0" />
                <span>Catálogo</span>
              </Link>
              <Link
                to="/configuracoes"
                className="inline-flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full border border-border-default hover:border-primary/40 transition-colors"
              >
                <SafeImage
                  src={user.avatarUrl}
                  alt={user.name}
                  className="w-7 h-7 rounded-full object-cover shrink-0"
                />
                <span className="hidden sm:inline text-xs font-semibold text-ink whitespace-nowrap">
                  {user.name.split(' ')[0]}
                </span>
              </Link>
            </div>
          </div>
        </header>

        {/* Scrollable Main Area */}
        <main className="flex-1 pt-16 pb-16 sm:pb-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            {children}
          </div>
        </main>

        {/* Fixed Compact Footer */}
        <footer className="fixed bottom-0 left-0 right-0 lg:left-64 z-30 h-12 bg-surface/95 backdrop-blur-md border-t border-border-default no-print">
          <div className="h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 text-xs text-ink-secondary">
            <span className="whitespace-nowrap truncate">
              © {new Date().getFullYear()} <strong className="text-ink">{SITE_CONFIG.name}</strong> • {SITE_CONFIG.location}
            </span>
            <div className="flex items-center gap-3 shrink-0">
              <Link to="/termos" className="hover:text-primary whitespace-nowrap">
                Termos
              </Link>
              <Link to="/privacidade" className="hover:text-primary whitespace-nowrap">
                Privacidade
              </Link>
              <button
                type="button"
                onClick={() => setCookieModalOpen(true)}
                className="hover:text-primary whitespace-nowrap"
              >
                Cookies
              </button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
