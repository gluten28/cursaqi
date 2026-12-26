import {
  BarChart3,
  BookOpen,
  CreditCard,
  FolderPlus,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Tag,
  Users,
  Video,
  X,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Link, useRouter } from '../lib/router';
import { SITE_CONFIG } from '../lib/supabase';
import { BrandLogo } from './BrandLogo';
import { SafeImage } from './SafeImage';

interface AdminLayoutProps {
  children: React.ReactNode;
  title?: string;
}

export function AdminLayout({ children, title = 'Admin' }: AdminLayoutProps) {
  const { path, navigate } = useRouter();
  const { user, logout, setCookieModalOpen } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    setSidebarOpen(false);
  }, [path]);

  const navItems = [
    { label: 'Resumo', to: '/admin', icon: LayoutDashboard },
    { label: 'Cursos', to: '/admin', icon: BookOpen, hash: 'cursos' },
    { label: 'Categorias', to: '/admin', icon: FolderPlus, hash: 'categorias' },
    { label: 'Alunos', to: '/admin/alunos', icon: Users },
    { label: 'Analytics', to: '/admin/pagamentos', icon: BarChart3, hash: 'analytics' },
    { label: 'Pagamentos', to: '/admin/pagamentos', icon: CreditCard },
    { label: 'Cupons', to: '/admin/pagamentos', icon: Tag, hash: 'cupons' },
    { label: 'Vídeos', to: '/admin', icon: Video, hash: 'videos' },
    { label: 'Conta', to: '/configuracoes', icon: Settings },
  ];

  const handleNavClick = (item: { to: string; hash?: string }) => {
    setSidebarOpen(false);
    navigate(item.to);
    if (item.hash) {
      window.setTimeout(() => {
        const el = document.getElementById(item.hash!);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }
  };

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
            <BrandLogo subtitle="Gestão" />
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              (item.to === '/admin' && path === '/admin' && !item.hash) ||
              (item.to === '/admin/alunos' && path === '/admin/alunos') ||
              (item.to === '/admin/pagamentos' && path === '/admin/pagamentos' && !item.hash) ||
              (item.to === '/configuracoes' && path === '/configuracoes');
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors text-left ${
                  active
                    ? 'bg-primary/10 text-primary font-semibold'
                    : 'text-ink-secondary hover:bg-surface-muted hover:text-ink'
                }`}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span>{item.label}</span>
              </button>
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
              <p className="text-[11px] text-primary font-semibold uppercase tracking-wide">
                Admin
              </p>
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
                <BrandLogo subtitle="Gestão" size="sm" />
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
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => handleNavClick(item)}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-ink-secondary hover:bg-surface-muted hover:text-ink transition-colors text-left"
                  >
                    <Icon className="w-[18px] h-[18px] shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="p-3 border-t border-border-default">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium text-danger bg-danger/5 hover:bg-danger/10"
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
        {/* Fixed Navbar */}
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

            <div className="flex items-center gap-2 shrink-0">
              <Link
                to="/cursos"
                className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-lg border border-border-default bg-surface hover:bg-surface-muted text-xs font-semibold text-ink whitespace-nowrap"
              >
                Ver Site
              </Link>
              <SafeImage
                src={user.avatarUrl}
                alt={user.name}
                className="w-8 h-8 rounded-full object-cover border border-border-default shrink-0"
              />
            </div>
          </div>
        </header>

        <main className="flex-1 pt-16 pb-16 sm:pb-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            {children}
          </div>
        </main>

        {/* Fixed Compact Footer */}
        <footer className="fixed bottom-0 left-0 right-0 lg:left-64 z-30 h-12 bg-surface/95 backdrop-blur-md border-t border-border-default no-print">
          <div className="h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 text-xs text-ink-secondary">
            <span className="whitespace-nowrap truncate">
              © {new Date().getFullYear()} <strong className="text-ink">{SITE_CONFIG.name}</strong> • Gestão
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
