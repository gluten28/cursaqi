import { GraduationCap } from 'lucide-react';
import { useState } from 'react';
import { SITE_CONFIG } from '../lib/supabase';

interface BrandLogoProps {
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  showText?: boolean;
}

export function BrandLogo({
  subtitle,
  size = 'md',
  className = '',
  showText = true,
}: BrandLogoProps) {
  const [imgError, setImgError] = useState(false);

  const boxSizes = {
    sm: 'h-8 w-8 rounded-lg',
    md: 'h-9 w-9 rounded-lg',
    lg: 'h-11 w-11 rounded-xl',
  };

  const titleSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-xl',
  };

  return (
    <span className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      {imgError ? (
        <span
          className={`${boxSizes[size]} bg-primary text-white flex items-center justify-center shrink-0 shadow-xs`}
        >
          <GraduationCap className={size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'} />
        </span>
      ) : (
        <img
          src={SITE_CONFIG.logoUrl}
          alt={SITE_CONFIG.name}
          onError={() => setImgError(true)}
          className={`${boxSizes[size]} object-contain bg-white border border-border-default p-0.5 shrink-0`}
        />
      )}
      {showText && (
        <span className="flex flex-col leading-none min-w-0">
          <span
            className={`font-display font-extrabold tracking-tight text-ink whitespace-nowrap ${titleSizes[size]}`}
          >
            {SITE_CONFIG.name}
          </span>
          {subtitle && (
            <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-tertiary mt-0.5 whitespace-nowrap">
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
