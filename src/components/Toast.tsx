import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function Toast() {
  const { toast, dismissToast } = useApp();
  if (!toast) return null;

  const styles = {
    success: 'bg-light-surface-container-lowest border-light-secondary text-light-on-surface',
    info: 'bg-light-surface-container-lowest border-light-primary text-light-on-surface',
    error: 'bg-light-error-container border-light-error text-light-on-error-container',
  }[toast.variant];

  const Icon =
    toast.variant === 'success'
      ? CheckCircle2
      : toast.variant === 'error'
      ? AlertCircle
      : Info;

  const iconColor =
    toast.variant === 'success'
      ? 'text-light-secondary'
      : toast.variant === 'error'
      ? 'text-light-error'
      : 'text-light-primary';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-50 max-w-sm flex items-center gap-3 px-4 py-3 rounded-md border shadow-md transition-all duration-surface-enter no-print ${styles}`}
    >
      <Icon className={`w-5 h-5 shrink-0 ${iconColor}`} aria-hidden="true" />
      <p className="font-body text-body-sm font-medium">{toast.message}</p>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Fechar notificação"
        className="ml-1 text-light-outline hover:text-light-on-surface shrink-0"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}
