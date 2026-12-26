import { Award, CheckCircle2, Search, ShieldCheck, XCircle } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { BrandLogo } from '../components/BrandLogo';
import { PublicLayout } from '../components/PublicLayout';
import { useApp } from '../context/AppContext';
import { Link, useRouter } from '../lib/router';
import { SITE_CONFIG } from '../lib/supabase';
import type { Certificate } from '../types';

export function VerifyCertificatePage() {
  const { search } = useRouter();
  const { verifyCertificate, certificates } = useApp();
  const [query, setQuery] = useState('');
  const [searched, setSearched] = useState(false);
  const [result, setResult] = useState<Certificate | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(search);
    const code = params.get('codigo');
    if (code) {
      setQuery(code);
      setResult(verifyCertificate(code));
      setSearched(true);
    }
  }, [search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setResult(verifyCertificate(query));
    setSearched(true);
  };

  return (
    <PublicLayout fullFooter>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-8">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-xl bg-light-primary-container text-light-primary flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface">
            Validar Certificado
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-xl mx-auto">
            Introduza o código único impresso no certificado {SITE_CONFIG.name} para confirmar a sua autenticidade.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1 flex items-center">
            <Search className="w-4 h-4 text-light-outline absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value.toUpperCase())}
              placeholder="Introduza o código do certificado"
              aria-label="Código do certificado"
              className="w-full rounded-md border border-light-outline-variant bg-light-surface pl-10 pr-3.5 py-2.5 font-mono text-body-md text-light-on-surface uppercase placeholder:normal-case placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 bg-light-primary hover:bg-primary-hover text-white px-6 py-2.5 rounded-md font-body text-label-lg transition-colors whitespace-nowrap shrink-0"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Verificar</span>
          </button>
        </form>

        {certificates.length > 0 && !searched && (
          <div className="bg-light-surface border border-light-outline-variant rounded-xl p-4 flex flex-wrap items-center justify-center gap-2 text-xs text-light-on-surface-variant">
            <span className="font-semibold text-light-on-surface">Códigos de exemplo:</span>
            {certificates.slice(0, 3).map((cert) => (
              <button
                key={cert.id}
                type="button"
                onClick={() => {
                  setQuery(cert.validationCode);
                  setResult(verifyCertificate(cert.validationCode));
                  setSearched(true);
                }}
                className="font-mono px-2.5 py-1 rounded-md bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary hover:text-light-primary transition-colors"
              >
                {cert.validationCode}
              </button>
            ))}
          </div>
        )}

        {searched && result && (
          <article className="bg-light-surface-container-lowest border-2 border-accent/40 rounded-xl p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant pb-4">
              <div className="inline-flex items-center gap-2 text-accent font-semibold text-sm">
                <CheckCircle2 className="w-5 h-5" />
                <span>Certificado Autêntico e Válido</span>
              </div>
              <span className="font-mono text-xs font-bold bg-accent-subtle text-on-accent-subtle px-3 py-1 rounded-md">
                {result.validationCode}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <BrandLogo size="lg" showText={false} />
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-wider font-semibold text-light-on-surface-variant">
                  Titular
                </p>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  {result.studentName}
                </h2>
                <p className="text-sm text-light-on-surface-variant">
                  Concluiu o curso <strong className="text-light-on-surface">{result.courseTitle}</strong>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-light-outline-variant text-sm">
              <div>
                <p className="text-light-on-surface-variant text-xs">Carga Horária</p>
                <p className="font-semibold text-light-on-surface tabular-nums">{result.hours} horas</p>
              </div>
              <div>
                <p className="text-light-on-surface-variant text-xs">Data de Emissão</p>
                <p className="font-semibold text-light-on-surface tabular-nums">{result.issuedAt}</p>
              </div>
              <div>
                <p className="text-light-on-surface-variant text-xs">Entidade Emissora</p>
                <p className="font-semibold text-light-on-surface">{SITE_CONFIG.name} • {SITE_CONFIG.location}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Link
                to={`/cursos/${result.courseId}`}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-light-primary hover:underline"
              >
                <Award className="w-4 h-4" />
                <span>Ver página do curso</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSearched(false);
                  setResult(null);
                }}
                className="text-xs font-semibold text-light-on-surface-variant hover:text-light-on-surface"
              >
                Validar outro código
              </button>
            </div>
          </article>
        )}

        {searched && !result && (
          <div className="bg-light-surface-container-lowest border border-danger/30 rounded-xl p-6 sm:p-8 text-center space-y-3">
            <XCircle className="w-10 h-10 text-danger mx-auto" />
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Código não encontrado
            </h2>
            <p className="text-sm text-light-on-surface-variant max-w-md mx-auto">
              Não encontrámos nenhum certificado emitido com o código <span className="font-mono font-semibold text-light-on-surface">{query}</span>. Verifique se digitou corretamente.
            </p>
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
