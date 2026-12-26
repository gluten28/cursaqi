import {
  Cookie,
  Facebook,
  Linkedin,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  X,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Link, useRouter } from '../lib/router';
import { SITE_CONFIG } from '../lib/supabase';
import { BrandLogo } from './BrandLogo';

interface PublicLayoutProps {
  children: React.ReactNode;
  fullFooter?: boolean;
}

export function PublicLayout({ children, fullFooter = false }: PublicLayoutProps) {
  const { path } = useRouter();
  const { isAuthenticated, user, setCookieModalOpen } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [path]);

  const navItems = [
    { label: 'Início', to: '/' },
    { label: 'Cursos', to: '/cursos' },
    { label: 'Certificados', to: '/certificados' },
    { label: 'Termos', to: '/termos' },
    { label: 'Privacidade', to: '/privacidade' },
  ];

  const isActive = (to: string) =>
    to === '/' ? path === '/' : path === to || path.startsWith(`${to}/`);

  return (
    <div className="min-h-screen flex flex-col bg-page text-ink">
      {/* Fixed Navbar */}
      <header className="fixed top-0 inset-x-0 z-40 h-16 bg-surface/95 backdrop-blur-md border-b border-border-default">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-border-default bg-surface text-ink hover:bg-surface-muted transition-colors shrink-0"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <Link to="/" className="shrink-0">
              <BrandLogo />
            </Link>
          </div>

          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`px-3.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive(item.to)
                    ? 'bg-primary/10 text-primary font-semibold'
                    : 'text-ink-secondary hover:text-ink hover:bg-surface-muted'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {isAuthenticated ? (
              <>
                {(user.role === 'admin' || user.role === 'instructor') && (
                  <Link
                    to="/admin"
                    className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-primary/30 bg-primary/10 hover:bg-primary/15 text-primary text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Admin</span>
                  </Link>
                )}
                <Link
                  to={user.role === 'admin' || user.role === 'instructor' ? '/admin' : '/painel'}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-primary hover:bg-primary-hover text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-[11px] font-bold">
                    {(user.name || user.email || 'U').charAt(0).toUpperCase()}
                  </span>
                  <span>Painel</span>
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/entrar"
                  className="hidden sm:inline-flex items-center px-3.5 py-2 rounded-lg text-sm font-semibold text-ink-secondary hover:text-ink hover:bg-surface-muted transition-colors whitespace-nowrap shrink-0"
                >
                  Entrar
                </Link>
                <Link
                  to="/entrar?tab=register"
                  className="inline-flex items-center px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  Criar Conta
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Mobile / Tablet Hamburger Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-ink/45 backdrop-blur-xs"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="fixed top-0 bottom-0 left-0 w-72 max-w-[85vw] bg-surface border-r border-border-default shadow-xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-16 px-4 border-b border-border-default flex items-center justify-between">
              <Link to="/" onClick={() => setMobileMenuOpen(false)}>
                <BrandLogo size="sm" />
              </Link>
              <button
                type="button"
                aria-label="Fechar menu"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg text-ink-secondary hover:text-ink hover:bg-surface-muted"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center px-3.5 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                    isActive(item.to)
                      ? 'bg-primary/10 text-primary font-semibold'
                      : 'text-ink-secondary hover:bg-surface-muted hover:text-ink'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setCookieModalOpen(true);
                }}
                className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-sm font-medium text-ink-secondary hover:bg-surface-muted hover:text-ink transition-colors"
              >
                <Cookie className="w-4 h-4 shrink-0" />
                <span>Cookies</span>
              </button>
            </nav>

            <div className="p-4 border-t border-border-default space-y-2.5 bg-surface-muted">
              {!isAuthenticated ? (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/entrar"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2 rounded-lg border border-border-default bg-surface text-center text-xs font-semibold text-ink"
                  >
                    Entrar
                  </Link>
                  <Link
                    to="/entrar?tab=register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2 rounded-lg bg-primary text-center text-xs font-semibold text-white"
                  >
                    Criar Conta
                  </Link>
                </div>
              ) : (
                <div className="space-y-2">
                  {(user.role === 'admin' || user.role === 'instructor') && (
                    <Link
                      to="/admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block w-full py-2.5 rounded-lg border border-primary/30 bg-primary/10 text-center text-xs font-semibold text-primary"
                    >
                      Painel Admin
                    </Link>
                  )}
                  <Link
                    to="/painel"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block w-full py-2.5 rounded-lg bg-primary text-center text-xs font-semibold text-white"
                  >
                    Abrir Painel
                  </Link>
                </div>
              )}
              <div className="pt-1 flex items-center justify-between text-xs text-ink-secondary">
                <span className="truncate">{SITE_CONFIG.location}</span>
                <div className="flex items-center gap-2">
                  <a
                    href={SITE_CONFIG.whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="WhatsApp"
                    className="p-1.5 rounded-md hover:bg-surface text-ink-secondary hover:text-primary"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </a>
                  <a
                    href={SITE_CONFIG.facebookUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Facebook"
                    className="p-1.5 rounded-md hover:bg-surface text-ink-secondary hover:text-primary"
                  >
                    <Facebook className="w-4 h-4" />
                  </a>
                  <a
                    href={SITE_CONFIG.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="LinkedIn"
                    className="p-1.5 rounded-md hover:bg-surface text-ink-secondary hover:text-primary"
                  >
                    <Linkedin className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content with fixed header/footer offsets */}
      <main className="flex-1 pt-16 pb-16 sm:pb-14">{children}</main>

      {/* Optional Extended Institutional Section */}
      {fullFooter && (
        <section className="bg-surface border-t border-border-default pb-16 sm:pb-14 -mt-16 sm:-mt-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="space-y-4">
              <BrandLogo />
              <p className="text-sm text-ink-secondary leading-relaxed">
                Ensino digital prático em Moçambique, com aulas em vídeo e certificado de participação na plataforma CursaQI.
              </p>
              <div className="flex items-center gap-2">
                <a
                  href={SITE_CONFIG.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="WhatsApp CursaQI"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-border-default text-ink-secondary hover:text-primary hover:border-primary/40 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
                <a
                  href={SITE_CONFIG.facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook CursaQI"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-border-default text-ink-secondary hover:text-primary hover:border-primary/40 transition-colors"
                >
                  <Facebook className="w-4 h-4" />
                </a>
                <a
                  href={SITE_CONFIG.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn CursaQI"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-border-default text-ink-secondary hover:text-primary hover:border-primary/40 transition-colors"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div>
              <h3 className="font-display text-sm font-bold text-ink mb-3">Plataforma</h3>
              <ul className="space-y-2 text-sm text-ink-secondary">
                <li>
                  <Link to="/" className="hover:text-primary transition-colors">
                    Início
                  </Link>
                </li>
                <li>
                  <Link to="/cursos" className="hover:text-primary transition-colors">
                    Cursos
                  </Link>
                </li>
                <li>
                  <Link to="/painel" className="hover:text-primary transition-colors">
                    Painel
                  </Link>
                </li>
                <li>
                  <Link to="/certificados" className="hover:text-primary transition-colors">
                    Certificados
                  </Link>
                </li>
                <li>
                  <Link to="/validar" className="hover:text-primary transition-colors">
                    Validar Código
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-sm font-bold text-ink mb-3">Legal</h3>
              <ul className="space-y-2 text-sm text-ink-secondary">
                <li>
                  <Link to="/termos" className="hover:text-primary transition-colors">
                    Termos de Uso
                  </Link>
                </li>
                <li>
                  <Link to="/privacidade" className="hover:text-primary transition-colors">
                    Privacidade
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setCookieModalOpen(true)}
                    className="hover:text-primary transition-colors text-left"
                  >
                    Cookies
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-sm font-bold text-ink mb-3">Contactos</h3>
              <ul className="space-y-2.5 text-sm text-ink-secondary">
                <li className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-primary shrink-0" />
                  <span>{SITE_CONFIG.location}</span>
                </li>
                <li className="flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-primary shrink-0" />
                  <a
                    href={SITE_CONFIG.whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-primary transition-colors"
                  >
                    {SITE_CONFIG.whatsappLabel}
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-primary shrink-0" />
                  <a
                    href={`mailto:${SITE_CONFIG.email}`}
                    className="hover:text-primary transition-colors break-all"
                  >
                    {SITE_CONFIG.email}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* Fixed Compact Footer */}
      <footer className="fixed bottom-0 inset-x-0 z-30 h-14 sm:h-12 bg-surface/95 backdrop-blur-md border-t border-border-default no-print">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-center sm:justify-between gap-1 sm:gap-4 text-xs text-ink-secondary">
          <div className="flex items-center gap-2 whitespace-nowrap">
            <span className="font-semibold text-ink">© {new Date().getFullYear()} {SITE_CONFIG.name}</span>
            <span className="text-border-strong">•</span>
            <span>{SITE_CONFIG.location}</span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 overflow-x-auto max-w-full">
            <Link to="/termos" className="hover:text-primary whitespace-nowrap shrink-0">
              Termos
            </Link>
            <Link to="/privacidade" className="hover:text-primary whitespace-nowrap shrink-0">
              Privacidade
            </Link>
            <button
              type="button"
              onClick={() => setCookieModalOpen(true)}
              className="hover:text-primary whitespace-nowrap shrink-0"
            >
              Cookies
            </button>
            <span className="hidden md:inline text-border-strong">|</span>
            <a
              href={SITE_CONFIG.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
              className="hidden md:inline-flex items-center gap-1 hover:text-primary whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>
            <a
              href={SITE_CONFIG.facebookUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="hidden md:inline-flex items-center hover:text-primary shrink-0"
            >
              <Facebook className="w-3.5 h-3.5" />
            </a>
            <a
              href={SITE_CONFIG.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="hidden md:inline-flex items-center hover:text-primary shrink-0"
            >
              <Linkedin className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
