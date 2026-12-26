import { CheckCircle2, Clock, MessageCircle, Play, Printer } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { SafeImage } from '../components/SafeImage';
import { formatMT, useApp } from '../context/AppContext';
import { Link } from '../lib/router';
import { SITE_CONFIG } from '../lib/supabase';

export function OrderConfirmationPage({ orderId }: { orderId: string }) {
  const { orders, courses } = useApp();
  const order = orders.find((o) => o.id === orderId) ?? orders[0];
  const course = courses.find((c) => c.id === order?.courseId) ?? courses[0];
  const lessonCount = course ? course.modules.reduce((acc, m) => acc + m.lessons.length, 0) : 0;
  const isPending = order?.status !== 'Aprovado';
  const whatsappUrl = `${SITE_CONFIG.whatsappUrl}?text=${encodeURIComponent(
    `Olá! Segue o comprovativo do pedido #${order?.id ?? ''} para o curso "${course?.title ?? ''}" no valor de ${formatMT(order?.amount ?? course?.price ?? 0)}.`
  )}`;

  return (
    <div className="bg-light-background text-light-on-background font-body min-h-screen flex flex-col">
      <header className="fixed top-0 inset-x-0 z-40 h-16 bg-light-surface-container-lowest border-b border-light-outline-variant px-4 sm:px-8 flex items-center justify-between no-print">
        <BrandLogo size="sm" />
        <Link
          to="/painel"
          className="font-body text-label-lg text-light-primary hover:underline whitespace-nowrap"
        >
          Painel
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-8 pt-24">
        <div className="w-full max-w-2xl bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 sm:p-10 shadow-sm flex flex-col gap-6">
          <div className="flex items-start gap-4">
            <div
              className={`w-12 h-12 rounded-md flex items-center justify-center shrink-0 ${
                isPending
                  ? 'bg-warning-container text-on-warning-container'
                  : 'bg-accent-subtle text-on-accent-subtle'
              }`}
            >
              {isPending ? (
                <Clock className="w-6 h-6" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
              )}
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-mono text-label-md text-light-secondary">
                Pedido #{order?.id ?? '—'}
              </span>
              <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
                {isPending ? 'Pedido registado — Aguardando confirmação' : 'Matrícula confirmada!'}
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {isPending
                  ? `Recebemos o seu pedido de transferência manual (${SITE_CONFIG.bankHolder}). Envie o comprovativo pelo WhatsApp para acelerar a aprovação e liberação do acesso.`
                  : `O seu pagamento via ${order?.methodLabel ?? 'Transferência Manual'} foi aprovado e o acesso vitalício ao curso já está liberado.`}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-md border border-light-outline-variant bg-light-surface flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <SafeImage
              src={course.imageUrl}
              alt={course.title}
              className="w-24 h-16 object-cover rounded-sm border border-light-outline-variant shrink-0"
            />
            <div className="flex-1 min-w-0">
              <h2 className="font-headline text-title-md text-light-on-surface">{course.title}</h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Por {course.instructor} • {lessonCount} aulas • Certificado incluído
              </p>
            </div>
            <span className="font-mono text-mono-md font-semibold text-light-on-surface tabular-nums shrink-0">
              {formatMT(order?.amount ?? course.price)}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-body-sm font-body bg-light-surface-container-low/50 p-4 rounded-md border border-light-outline-variant">
            <div>
              <p className="text-light-on-surface-variant">Método de pagamento</p>
              <p className="font-semibold text-light-on-surface">
                {order?.methodDetail || '—'}
              </p>
            </div>
            <div>
              <p className="text-light-on-surface-variant">Recibo enviado para</p>
              <p className="font-semibold text-light-on-surface">
                {order?.studentEmail || '—'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 no-print">
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to="/painel"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-label-lg hover:bg-light-surface-container-low"
              >
                <span>Meus Cursos</span>
              </Link>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-label-lg hover:bg-light-surface-container-low"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>Recibo</span>
              </button>
            </div>
            {isPending ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-accent text-on-accent px-6 py-2.5 rounded-md font-body text-label-lg shadow-sm hover:opacity-90"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Enviar comprovativo</span>
              </a>
            ) : (
              <Link
                to={`/aula/${course.id}`}
                className="inline-flex items-center justify-center gap-2 bg-accent text-on-accent px-6 py-2.5 rounded-md font-body text-label-lg shadow-sm hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary focus-visible:ring-offset-2"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>Estudar agora</span>
              </Link>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
