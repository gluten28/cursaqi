import { useState } from 'react';
import { Award, Download, Printer, Share2, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { BrandLogo } from '../components/BrandLogo';
import { StudentLayout } from '../components/StudentLayout';
import { useApp } from '../context/AppContext';
import type { Certificate } from '../types';

export function CertificatesPage() {
  const { certificates, notify } = useApp();
  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);

  const handleShare = (cert: Certificate) => {
    const shareText = `Certificado CursaQI — ${cert.courseTitle} (Código: ${cert.validationCode})`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareText).catch(() => {});
    }
    notify(`Código ${cert.validationCode} copiado para partilha.`);
  };

  return (
    <StudentLayout title="Certificados">
      <div className="w-full flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Certificados digitais de participação emitidos pela plataforma CursaQI (não acreditados nem válidos para concursos públicos).
          </p>
          <div className="flex items-center gap-3 shrink-0">
            <span className="font-mono text-body-sm text-light-on-surface-variant tabular-nums">
              {certificates.length} emitido{certificates.length === 1 ? '' : 's'}
            </span>
            <a
              href="#/validar"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-light-primary text-xs font-semibold hover:bg-light-primary-container transition-colors whitespace-nowrap"
            >
              Validar Código
            </a>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {certificates.map((cert) => {
            const isPrimary = cert.theme === 'primary';
            return (
              <article
                key={cert.id}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden shadow-sm flex flex-col"
              >
                <div
                  className={`p-6 border-b border-light-outline-variant flex flex-col gap-3 ${
                    isPrimary ? 'bg-light-primary-container' : 'bg-light-secondary-container'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`font-body text-label-md ${
                        isPrimary
                          ? 'text-light-on-primary-container'
                          : 'text-light-on-secondary-container'
                      }`}
                    >
                      CERTIFICADO DE PARTICIPAÇÃO
                    </span>
                    <Award
                      className={`w-5 h-5 ${
                        isPrimary ? 'text-light-primary' : 'text-light-secondary'
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                  <h2
                    className={`font-headline text-title-lg ${
                      isPrimary
                        ? 'text-light-on-primary-container'
                        : 'text-light-on-secondary-container'
                    }`}
                  >
                    {cert.courseTitle}
                  </h2>
                  <p
                    className={`font-body text-body-sm ${
                      isPrimary
                        ? 'text-light-on-primary-container/80'
                        : 'text-light-on-secondary-container/80'
                    }`}
                  >
                    Concluído por {cert.studentName} • Carga horária: {cert.hours} horas
                  </p>
                </div>
                <div className="p-5 flex flex-col gap-4">
                  <div className="grid grid-cols-2 gap-3 text-body-sm">
                    <div>
                      <p className="text-light-on-surface-variant">Data de emissão</p>
                      <p className="font-semibold text-light-on-surface tabular-nums">
                        {cert.issuedAt}
                      </p>
                    </div>
                    <div>
                      <p className="text-light-on-surface-variant">Código de validação</p>
                      <p className="font-mono text-light-on-surface">{cert.validationCode}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-light-outline-variant">
                    <button
                      type="button"
                      onClick={() => setSelectedCert(cert)}
                      className="flex-1 inline-flex items-center justify-center gap-2 bg-light-primary text-light-on-primary px-4 py-2 rounded-md font-body text-label-lg hover:opacity-90 whitespace-nowrap"
                    >
                      <Download className="w-4 h-4" aria-hidden="true" />
                      <span>Descarregar PDF</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShare(cert)}
                      className="inline-flex items-center justify-center gap-2 border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface px-4 py-2 rounded-md font-body text-label-lg hover:bg-light-surface-container-low whitespace-nowrap"
                    >
                      <Share2 className="w-4 h-4" aria-hidden="true" />
                      <span>Partilhar</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Modal de pré-visualização / impressão de certificado */}
      {selectedCert && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Certificado"
          className="fixed inset-0 z-50 bg-light-on-surface/70 flex items-center justify-center p-4"
          onClick={() => setSelectedCert(null)}
        >
          <div
            className="w-full max-w-2xl bg-light-surface-container-lowest rounded-md border border-light-outline-variant shadow-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between no-print">
              <h3 className="font-headline text-title-md text-light-on-surface">
                Certificado de Participação
              </h3>
              <button
                type="button"
                aria-label="Fechar"
                onClick={() => setSelectedCert(null)}
                className="w-8 h-8 rounded-md flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-8 sm:p-10 bg-light-surface-container-lowest border-b border-light-outline-variant">
              <div className="border-2 border-light-primary/30 rounded-md p-6 sm:p-8 text-center flex flex-col items-center gap-4">
                <BrandLogo size="lg" showText={false} />
                <p className="font-body text-label-md text-light-primary tracking-wider font-bold">
                  CURSAQI
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Certificamos que
                </p>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  {selectedCert.studentName}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant max-w-md">
                  participou do curso{' '}
                  <strong className="text-light-on-surface font-semibold">
                    {selectedCert.courseTitle}
                  </strong>
                  {' '}na plataforma CursaQI, com carga horária total de {selectedCert.hours} horas.
                </p>
                <p className="text-[11px] text-light-on-surface-variant bg-light-surface border border-light-outline-variant rounded-md px-3 py-2 max-w-md">
                  Este documento comprova apenas a participação na plataforma CursaQI. Não possui acreditação oficial nem é válido para concursos públicos ou equivalência académica.
                </p>
                <div className="w-full pt-5 mt-2 border-t border-light-outline-variant flex flex-col sm:flex-row items-center justify-between gap-4 text-body-sm">
                  <div className="text-center sm:text-left">
                    <p className="text-light-on-surface-variant tabular-nums">
                      Emitido em {selectedCert.issuedAt}
                    </p>
                    <p className="font-mono font-semibold text-light-on-surface mt-0.5">
                      {selectedCert.validationCode}
                    </p>
                    <p className="text-[11px] text-light-outline mt-0.5">
                      Digitalize o QR Code para validar autenticidade
                    </p>
                  </div>
                  <div className="p-2 bg-white border border-light-outline-variant rounded-md shrink-0">
                    <QRCodeSVG
                      value={`${window.location.origin}/#/validar?codigo=${encodeURIComponent(
                        selectedCert.validationCode
                      )}`}
                      size={76}
                      level="M"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 flex justify-end gap-3 no-print">
              <button
                type="button"
                onClick={() => setSelectedCert(null)}
                className="px-4 py-2 rounded-md border border-light-outline-variant text-light-on-surface font-body text-label-lg hover:bg-light-surface-container-low"
              >
                Fechar
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 bg-light-primary text-light-on-primary px-4 py-2 rounded-md font-body text-label-lg hover:opacity-90"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>Imprimir / Guardar PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </StudentLayout>
  );
}
