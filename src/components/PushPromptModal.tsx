import { Bell, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  getNotificationPermission,
  requestAndSubscribePush,
  showNativeNotification,
} from '../lib/pwa';

const DISMISS_KEY = 'cursaqi_push_prompt_dismissed_at';
const SNOOZE_MS = 7 * 24 * 60 * 60 * 1000; // 7 dias

function wasRecentlyDismissed(): boolean {
  try {
    const raw = localStorage.getItem(DISMISS_KEY);
    if (!raw) return false;
    const timestamp = Number(raw);
    if (!Number.isFinite(timestamp)) return false;
    return Date.now() - timestamp < SNOOZE_MS;
  } catch {
    return false;
  }
}

export function PushPromptModal() {
  const { isAuthenticated, user, notify } = useApp();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setOpen(false);
      return;
    }
    if (getNotificationPermission() !== 'default') return;
    if (wasRecentlyDismissed()) return;

    const timer = window.setTimeout(() => {
      if (getNotificationPermission() === 'default' && !wasRecentlyDismissed()) {
        setOpen(true);
      }
    }, 3000);

    return () => window.clearTimeout(timer);
  }, [isAuthenticated]);

  const handleDismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // Ignore storage errors
    }
    setOpen(false);
  };

  const handleEnable = async () => {
    setBusy(true);
    const result = await requestAndSubscribePush(user.email);
    setBusy(false);
    setOpen(false);

    if (result.permission === 'granted') {
      notify(
        result.subscribed
          ? 'Notificações push ativadas com sucesso!'
          : 'Notificações do navegador ativadas.'
      );
      await showNativeNotification(
        'CursaQI',
        'Notificações ativadas! Avisaremos sobre aprovações de pagamento e novidades.',
        '/painel'
      );
    } else {
      handleDismiss();
      if (result.error) notify(result.error, 'info');
    }
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="push-prompt-title"
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:max-w-sm z-50 no-print"
    >
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl shadow-lg p-5 flex flex-col gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
            <Bell className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="flex-1 min-w-0">
            <h2
              id="push-prompt-title"
              className="font-headline text-title-md text-light-on-surface"
            >
              Ativar notificações push?
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-1 leading-relaxed">
              Receba avisos imediatos quando o seu pagamento for aprovado, novas aulas forem lançadas ou houver respostas às suas dúvidas.
            </p>
          </div>
          <button
            type="button"
            aria-label="Fechar convite de notificações"
            onClick={handleDismiss}
            className="p-1 rounded-md text-light-on-surface-variant hover:bg-light-surface-container-low shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={handleDismiss}
            className="px-3.5 py-2 rounded-md border border-light-outline-variant bg-light-surface hover:bg-light-surface-container-low text-xs font-semibold text-light-on-surface transition-colors whitespace-nowrap"
          >
            Agora não
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={handleEnable}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-light-primary text-light-on-primary hover:opacity-90 disabled:opacity-60 text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <Bell className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{busy ? 'A ativar...' : 'Ativar notificações'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
