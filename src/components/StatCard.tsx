import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  helper?: string;
  tone?: 'primary' | 'secondary' | 'warning';
}

export function StatCard({
  icon: Icon,
  label,
  value,
  helper,
  tone = 'primary',
}: StatCardProps) {
  const toneClasses = {
    primary: 'bg-light-primary-container text-light-on-primary-container',
    secondary: 'bg-light-secondary-container text-light-on-secondary-container',
    warning: 'bg-warning-container text-on-warning-container',
  };

  return (
    <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 shadow-sm flex items-center gap-4 min-w-0">
      <div
        className={`w-11 h-11 rounded-md flex items-center justify-center shrink-0 ${toneClasses[tone]}`}
      >
        <Icon className="w-5 h-5" aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-body text-body-sm text-light-on-surface-variant truncate">{label}</p>
        <p className="font-headline text-headline-md text-light-on-surface tabular-nums leading-tight mt-0.5">
          {value}
          {helper && (
            <span className="font-body text-body-sm text-light-on-surface-variant font-normal ml-1.5">
              {helper}
            </span>
          )}
        </p>
      </div>
    </article>
  );
}
