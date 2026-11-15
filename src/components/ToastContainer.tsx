import React, { useEffect } from "react";
import { Bell, X } from "lucide-react";
import { PlatformNotification } from "../types";

interface ToastItemProps {
  key?: React.Key;
  toast: PlatformNotification;
  onDismiss: (id: string) => void;
}

function ToastItemComponent({ toast, onDismiss }: ToastItemProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, 3500);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  return (
    <div
      className="w-full max-w-sm bg-[#0a2540] text-white border border-slate-700 rounded-xl shadow-lg p-4 flex items-start justify-between gap-3 pointer-events-auto"
      id={`toast-item-${toast.id}`}
    >
      <div className="w-8 h-8 rounded-lg bg-[#0d9488] text-white flex items-center justify-center shrink-0 mt-0.5">
        <Bell className="h-4 w-4 fill-current" />
      </div>

      <div className="flex-1 min-w-0 text-left">
        <h5 className="font-sans font-bold text-white text-xs leading-tight mb-1">
          {toast.title}
        </h5>
        <p className="text-slate-200 font-sans text-xs leading-snug">
          {toast.message}
        </p>
      </div>

      <button
        onClick={() => onDismiss(toast.id)}
        className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer shrink-0"
        title="Fechar aviso"
        id={`toast-dismiss-${toast.id}`}
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

interface ToastContainerProps {
  toasts: PlatformNotification[];
  onDismissToast: (id: string) => void;
}

export default function ToastContainer({ toasts, onDismissToast }: ToastContainerProps) {
  const visibleToasts = toasts.slice(-1);
  if (visibleToasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 flex flex-col gap-2 w-[calc(100vw-2rem)] max-w-sm pointer-events-none select-none"
      id="cursaqi-toast-container"
    >
      {visibleToasts.map((t) => (
        <ToastItemComponent key={t.id} toast={t} onDismiss={onDismissToast} />
      ))}
    </div>
  );
}
