import { Cookie, ShieldCheck, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Link } from '../lib/router';

export function CookieBanner() {
  const { cookiePrefs, saveCookiePrefs, cookieModalOpen, setCookieModalOpen } = useApp();
  const [preferences, setPreferences] = useState(true);
  const [analytics, setAnalytics] = useState(false);

  useEffect(() => {
    if (cookiePrefs) {
      setPreferences(cookiePrefs.preferences);
      setAnalytics(cookiePrefs.analytics);
    }
  }, [cookiePrefs, cookieModalOpen]);

  const showBanner = cookiePrefs === null && !cookieModalOpen;

  return (
    <>
      {showBanner && (
        <div
          role="dialog"
          aria-label="Aviso de Cookies"
          className="fixed bottom-16 lg:bottom-14 left-3 right-3 sm:left-auto sm:right-5 sm:max-w-md z-50 no-print bg-surface border border-border-default rounded-2xl shadow-lg p-5"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Cookie className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="font-display text-sm font-bold text-ink">
                Cookies e Privacidade
              </h2>
              <p className="text-xs text-ink-secondary mt-1 leading-relaxed">
                A CursaQI usa cookies essenciais para o funcionamento da plataforma e cookies opcionais para melhorar a sua experiência. Consulte a nossa{' '}
                <Link
                  to="/privacidade"
                  className="text-primary font-semibold hover:underline"
                >
                  Política de Privacidade
                </Link>
                .
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setCookieModalOpen(true)}
              className="px-3 py-2 rounded-lg border border-border-default text-xs font-semibold text-ink-secondary hover:text-ink hover:bg-surface-muted transition-colors whitespace-nowrap"
            >
              Gerir
            </button>
            <button
              type="button"
              onClick={() => saveCookiePrefs({ preferences: false, analytics: false })}
              className="px-3 py-2 rounded-lg border border-border-default text-xs font-semibold text-ink hover:bg-surface-muted transition-colors whitespace-nowrap"
            >
              Rejeitar opcionais
            </button>
            <button
              type="button"
              onClick={() => saveCookiePrefs({ preferences: true, analytics: true })}
              className="px-3.5 py-2 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              Aceitar todos
            </button>
          </div>
        </div>
      )}

      {cookieModalOpen && (
        <div
          className="fixed inset-0 z-50 no-print bg-ink/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setCookieModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Preferências de Cookies"
            className="w-full max-w-lg bg-surface border border-border-default rounded-2xl shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-border-default">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-primary shrink-0" />
                <h2 className="font-display text-base font-bold text-ink">
                  Preferências de Cookies
                </h2>
              </div>
              <button
                type="button"
                aria-label="Fechar"
                onClick={() => setCookieModalOpen(false)}
                className="p-1.5 rounded-lg text-ink-tertiary hover:text-ink hover:bg-surface-muted transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex items-start justify-between gap-4 p-4 rounded-xl bg-surface-muted border border-border-subtle">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink">Cookies Essenciais</p>
                  <p className="text-xs text-ink-secondary mt-1 leading-relaxed">
                    Necessários para autenticação, progresso das aulas, segurança e checkout. Não podem ser desativados.
                  </p>
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-success bg-success/10 px-2.5 py-1 rounded-md shrink-0 whitespace-nowrap">
                  Sempre ativo
                </span>
              </div>

              <label className="flex items-start justify-between gap-4 p-4 rounded-xl border border-border-default hover:border-primary/40 transition-colors cursor-pointer">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink">Preferências</p>
                  <p className="text-xs text-ink-secondary mt-1 leading-relaxed">
                    Guardam filtros do catálogo, favoritos, anotações locais e estado do menu para facilitar o seu estudo.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={preferences}
                  onChange={(e) => setPreferences(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-border-strong text-primary focus:ring-primary shrink-0"
                />
              </label>

              <label className="flex items-start justify-between gap-4 p-4 rounded-xl border border-border-default hover:border-primary/40 transition-colors cursor-pointer">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink">Análise e Desempenho</p>
                  <p className="text-xs text-ink-secondary mt-1 leading-relaxed">
                    Ajudam a compreender que cursos e recursos são mais úteis para melhorar continuamente a CursaQI.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={analytics}
                  onChange={(e) => setAnalytics(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-border-strong text-primary focus:ring-primary shrink-0"
                />
              </label>

              <p className="text-xs text-ink-tertiary">
                Mais detalhes na nossa{' '}
                <Link
                  to="/privacidade"
                  onClick={() => setCookieModalOpen(false)}
                  className="text-primary font-semibold hover:underline"
                >
                  Política de Privacidade
                </Link>{' '}
                e nos{' '}
                <Link
                  to="/termos"
                  onClick={() => setCookieModalOpen(false)}
                  className="text-primary font-semibold hover:underline"
                >
                  Termos de Uso
                </Link>
                .
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 px-6 py-4 bg-surface-muted border-t border-border-default">
              <button
                type="button"
                onClick={() => saveCookiePrefs({ preferences: false, analytics: false })}
                className="px-4 py-2 rounded-lg border border-border-default bg-surface text-xs font-semibold text-ink hover:bg-surface-muted transition-colors whitespace-nowrap"
              >
                Apenas essenciais
              </button>
              <button
                type="button"
                onClick={() => saveCookiePrefs({ preferences, analytics })}
                className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold transition-colors whitespace-nowrap"
              >
                Guardar preferências
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
