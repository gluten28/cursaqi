import React, { useState } from 'react';
import { ArrowLeft, Mail, MailCheck } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { Link } from '../lib/router';
import { supabase } from '../lib/supabase';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setErrorMsg(null);
    if (supabase) {
      setLoading(true);
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/#/entrar`,
      });
      setLoading(false);
      if (error) {
        setErrorMsg(error.message || 'Não foi possível enviar o e-mail de recuperação.');
        return;
      }
    }
    setSent(true);
  };

  return (
    <div className="bg-light-background text-light-on-background font-body min-h-screen flex flex-col justify-center items-center p-4 sm:p-6">
      <main className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 sm:p-8 shadow-sm flex flex-col gap-6">
        <BrandLogo size="sm" />

        {!sent ? (
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <h1 className="font-headline text-headline-md text-light-on-surface">
                Recuperar senha
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Introduza o e-mail associado à sua conta para receber um link de redefinição.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-lg text-light-on-surface">
                  E-mail cadastrado
                </span>
                <div className="relative flex items-center">
                  <span
                    className="absolute left-3.5 text-light-outline pointer-events-none"
                    aria-hidden="true"
                  >
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nome@exemplo.co.mz"
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest pl-10 pr-3.5 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary focus:outline-none"
                  />
                </div>
              </label>

              {errorMsg && (
                <p
                  role="alert"
                  className="rounded-md bg-light-error-container text-light-on-error-container px-3 py-2 text-xs font-medium"
                >
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-light-primary text-light-on-primary py-2.5 rounded-md font-body text-label-lg shadow-sm hover:opacity-90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
              >
                {loading ? 'A enviar...' : 'Enviar link de recuperação'}
              </button>
            </form>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="w-11 h-11 rounded-md bg-accent-subtle text-on-accent-subtle flex items-center justify-center">
              <MailCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-1">
              <h1 className="font-headline text-title-lg text-light-on-surface">
                Verifique a sua caixa de entrada
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Enviámos as instruções de redefinição de senha para{' '}
                <strong className="text-light-on-surface font-medium">{email}</strong>. O link é
                válido por 30 minutos.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSent(false)}
              className="text-left font-body text-label-lg text-light-primary hover:underline"
            >
              Reenviar para outro e-mail
            </button>
          </div>
        )}

        <div className="pt-4 border-t border-light-outline-variant">
          <Link
            to="/entrar"
            className="inline-flex items-center gap-2 font-body text-label-lg text-light-on-surface-variant hover:text-light-primary"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Voltar para o login</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
