import { ArrowLeft, Lock, ShieldAlert } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';
import { Link } from '../lib/router';
import { isSupabaseConfigured, SITE_CONFIG } from '../lib/supabase';

export function UnauthorizedPage() {
  const configured = isSupabaseConfigured();

  return (
    <PublicLayout>
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <div className="bg-surface border border-border-default rounded-2xl p-8 text-center shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-danger/10 text-danger flex items-center justify-center mx-auto mb-5">
            <ShieldAlert className="w-7 h-7" />
          </div>

          <h1 className="font-display text-2xl font-extrabold text-ink tracking-tight">
            Acesso Restrito
          </h1>
          <p className="text-sm text-ink-secondary mt-3 leading-relaxed">
            Esta área da {SITE_CONFIG.name} está disponível apenas para utilizadores com permissão <strong className="text-ink">admin</strong> validada no Supabase.
          </p>

          <div className="mt-5 p-4 rounded-xl bg-surface-muted border border-border-subtle text-left text-xs text-ink-secondary flex items-start gap-3">
            <Lock className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              {configured
                ? 'Inicie sessão com uma conta marcada com role = "admin" na tabela users (ou profiles) do Supabase para continuar. Caso já seja admin, verifique as políticas RLS de leitura da tabela users.'
                : 'A verificação administrativa via Supabase ainda não está ligada neste ambiente. O painel permanece bloqueado por segurança.'}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-border-default bg-surface hover:bg-surface-muted text-sm font-semibold text-ink transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Início</span>
            </Link>
            <Link
              to="/entrar"
              className="inline-flex items-center px-5 py-2.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-sm font-semibold transition-colors"
            >
              Entrar
            </Link>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
