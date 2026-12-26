import React, { useEffect, useState } from 'react';
import { BrandLogo } from '../components/BrandLogo';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { Link, useRouter } from '../lib/router';
import { SITE_CONFIG } from '../lib/supabase';

export function AuthPage() {
  const { search, navigate } = useRouter();
  const { login, register, courses } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(search);
    if (params.get('mode') === 'register' || params.get('tab') === 'register') {
      setMode('register');
    } else {
      setMode('login');
    }
    setErrorMsg(null);
    setInfoMsg(null);
  }, [search]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    const result = await login(email, undefined, undefined, password);
    setSubmitting(false);
    if (!result.ok) {
      setErrorMsg(result.error || 'E-mail ou senha incorretos.');
      return;
    }
    navigate(result.role === 'admin' || result.role === 'instructor' ? '/admin' : '/painel');
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setSubmitting(true);
    const result = await register(name, email, password);
    setSubmitting(false);
    if (!result.ok) {
      setErrorMsg(result.error || 'Não foi possível criar a conta.');
      return;
    }
    if (result.needsEmailConfirmation) {
      setInfoMsg('Conta criada! Verifique o seu e-mail para confirmar o acesso antes de entrar.');
      setMode('login');
      return;
    }
    navigate('/painel');
  };

  return (
    <div className="bg-light-background text-light-on-background font-body min-h-screen flex flex-col justify-center items-center p-4 sm:p-6">
      <main className="w-full max-w-4xl bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Formulário */}
        <div className="md:col-span-7 p-6 sm:p-10 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <BrandLogo size="sm" />
          </div>

          {/* Alternador Entrar / Criar Conta */}
          <div
            role="tablist"
            aria-label="Modo de autenticação"
            className="grid grid-cols-2 bg-light-surface-container-low p-1 rounded-md border border-light-outline-variant"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              onClick={() => setMode('login')}
              className={`py-2 rounded-sm font-body text-label-lg transition-colors duration-state-change ${
                mode === 'login'
                  ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Entrar
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              onClick={() => setMode('register')}
              className={`py-2 rounded-sm font-body text-label-lg transition-colors duration-state-change ${
                mode === 'register'
                  ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Criar Conta
            </button>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-md border border-light-error/30 bg-light-error-container text-light-on-error-container px-3.5 py-2.5 text-sm font-medium"
            >
              {errorMsg}
            </div>
          )}

          {infoMsg && (
            <div
              role="status"
              className="rounded-md border border-light-secondary/30 bg-accent-subtle text-on-accent-subtle px-3.5 py-2.5 text-sm font-medium"
            >
              {infoMsg}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <div>
                <h1 className="font-headline text-headline-md text-light-on-surface">
                  Bem-vindo de volta
                </h1>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Aceda aos seus cursos e certificados.
                </p>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-lg text-light-on-surface">E-mail</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nome@exemplo.co.mz"
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-lg text-light-on-surface">Senha</span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                />
              </label>

              <div className="flex items-center justify-between gap-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="rounded-sm border-light-outline-variant text-light-primary focus:ring-light-primary"
                  />
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Lembrar de mim
                  </span>
                </label>
                <Link
                  to="/recuperar-senha"
                  className="font-body text-body-sm text-light-primary hover:underline"
                >
                  Esqueci a senha
                </Link>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-light-primary text-light-on-primary py-2.5 rounded-md font-body text-label-lg shadow-sm hover:opacity-90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
              >
                {submitting ? 'A entrar...' : 'Entrar na minha conta'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="flex flex-col gap-4">
              <div>
                <h1 className="font-headline text-headline-md text-light-on-surface">
                  Criar nova conta
                </h1>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Comece a estudar hoje mesmo.
                </p>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-lg text-light-on-surface">Nome completo</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Seu nome completo"
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-lg text-light-on-surface">E-mail</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nome@exemplo.co.mz"
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-lg text-light-on-surface">Criar senha</span>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 8 caracteres"
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                />
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-accent text-on-accent py-2.5 rounded-md font-body text-label-lg shadow-sm hover:opacity-90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary focus-visible:ring-offset-2"
              >
                {submitting ? 'A criar conta...' : 'Criar conta gratuita'}
              </button>
            </form>
          )}

          <p className="text-center text-xs text-ink-tertiary leading-relaxed">
            Ao continuar, concorda com os{' '}
            <Link to="/termos" className="text-primary font-semibold hover:underline">
              Termos de Uso
            </Link>{' '}
            e a{' '}
            <Link to="/privacidade" className="text-primary font-semibold hover:underline">
              Política de Privacidade
            </Link>{' '}
            da CursaQI.
          </p>
        </div>

        {/* Painel Lateral Visual */}
        <div className="hidden md:flex md:col-span-5 bg-light-primary-container p-8 flex-col justify-between border-l border-light-outline-variant">
          <div className="flex flex-col gap-3">
            <span className="font-body text-label-md text-light-on-primary-container">
              CursaQI
            </span>
            <h2 className="font-headline text-headline-md text-light-on-primary-container">
              Aprenda com quem trabalha no mercado real.
            </h2>
          </div>
          <SafeImage
            src={courses[0]?.imageUrl || SITE_CONFIG.logoUrl}
            alt="Ambiente de aprendizagem CursaQI"
            className="w-full aspect-video object-cover rounded-md border border-light-outline-variant shadow-sm"
          />
          <div>
            <p className="font-body text-body-sm text-light-on-primary-container font-medium">
              Acesso vitalício às suas aulas, progresso sincronizado e certificado de participação CursaQI.
            </p>
            <p className="font-body text-label-sm text-light-on-primary-container/80 mt-1">
              {SITE_CONFIG.name} • {SITE_CONFIG.location}
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
