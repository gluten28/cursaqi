import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Image as ImageIcon,
  Landmark,
  Lock,
  ShieldCheck,
  Smartphone,
  Trash2,
  Upload,
} from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { formatMT, useApp } from '../context/AppContext';
import { Link, useRouter } from '../lib/router';
import {
  MANUAL_PAYMENT_ACCOUNTS,
  SITE_CONFIG,
  getCouponDiscountAmount,
  isCouponValidForCourse,
  uploadPaymentReceiptToSupabase,
} from '../lib/supabase';
import type { PaymentMethod } from '../types';

export function CheckoutPage({ courseId }: { courseId: string }) {
  const {
    courses,
    coupons,
    paymentMethods,
    authUserId,
    completeOrder,
    getEffectivePrice,
    notify,
  } = useApp();
  const { navigate } = useRouter();

  const course = courses.find((c) => c.id === courseId) ?? courses[0];

  const availableAccounts = useMemo(() => {
    const seen = new Set<PaymentMethod>();
    const list =
      paymentMethods.length > 0
        ? paymentMethods
            .filter((pm) => pm.isActive)
            .map((pm) => ({
              id: pm.id,
              method: pm.type,
              name: pm.name,
              provider:
                pm.bank ||
                (pm.type === 'mpesa'
                  ? 'Vodacom Moçambique'
                  : pm.type === 'emola'
                    ? 'Movitel Moçambique'
                    : 'Transferência Bancária'),
              accountNumber:
                pm.phone ||
                pm.accountNumber ||
                MANUAL_PAYMENT_ACCOUNTS.find((a) => a.method === pm.type)?.accountNumber ||
                '',
              holder: pm.accountName || SITE_CONFIG.bankHolder,
              instructions:
                pm.instructions ||
                `Transfira o valor total para a conta ${pm.name} acima, envie a imagem do comprovativo e indique a referência abaixo.`,
            }))
        : MANUAL_PAYMENT_ACCOUNTS;

    // Garante que cada forma de pagamento (M-Pesa, e-Mola, BIM) aparece apenas uma vez.
    return list.filter((acc) => {
      if (seen.has(acc.method)) return false;
      seen.add(acc.method);
      return true;
    });
  }, [paymentMethods]);

  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>(
    availableAccounts[0]?.method ?? 'mpesa'
  );
  const [reference, setReference] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>(null);
  const [autoCouponDismissed, setAutoCouponDismissed] = useState(false);
  const [couponError, setCouponError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!course) {
    return (
      <div className="min-h-screen bg-light-background flex items-center justify-center p-6">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 text-center max-w-md space-y-4">
          <p className="font-headline text-title-md text-light-on-surface">
            Curso não encontrado.
          </p>
          <Link to="/cursos" className="inline-block text-light-primary font-semibold hover:underline">
            Voltar ao catálogo
          </Link>
        </div>
      </div>
    );
  }

  const activeAccount =
    availableAccounts.find((a) => a.method === selectedMethod) ?? availableAccounts[0];

  const effectivePrice = getEffectivePrice(course);
  const subtotal =
    course.originalPrice && course.originalPrice > course.price
      ? course.originalPrice
      : course.price;
  const promoDiscount = Math.max(0, subtotal - course.price);

  const manualCoupon = appliedCouponCode
    ? coupons.find(
        (c) =>
          c.code.toUpperCase() === appliedCouponCode &&
          isCouponValidForCourse(c, course.id)
      )
    : undefined;

  const autoCoupon = !manualCoupon && !autoCouponDismissed ? effectivePrice.appliedCoupon : null;
  const appliedCoupon = manualCoupon ?? autoCoupon ?? undefined;

  const couponDiscount = appliedCoupon
    ? getCouponDiscountAmount(appliedCoupon, course.price)
    : 0;

  const totalDiscount = promoDiscount + couponDiscount;
  const finalTotal = Math.max(0, course.price - couponDiscount);

  const handleCopy = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      notify(`Número ${value} copiado!`);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      notify(`Copie manualmente: ${value}`, 'info');
    }
  };

  const handleReceiptChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      notify('Selecione uma imagem válida (JPG, PNG ou WEBP).', 'error');
      e.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      notify('A imagem do comprovativo deve ter no máximo 5 MB.', 'error');
      e.target.value = '';
      return;
    }
    if (receiptPreview) URL.revokeObjectURL(receiptPreview);
    setReceiptFile(file);
    setReceiptPreview(URL.createObjectURL(file));
  };

  const handleClearReceipt = () => {
    if (receiptPreview) URL.revokeObjectURL(receiptPreview);
    setReceiptFile(null);
    setReceiptPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponError('Introduza um código de cupom.');
      return;
    }
    const found = coupons.find(
      (c) => c.code.toUpperCase() === code && isCouponValidForCourse(c, course.id)
    );
    if (!found) {
      setCouponError('Cupom inválido, expirado ou não aplicável a este curso.');
      setAppliedCouponCode(null);
      return;
    }
    setAppliedCouponCode(found.code);
    setAutoCouponDismissed(false);
    setCouponError('');
    notify(`Cupom ${found.code} aplicado!`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanRef = reference.trim();
    if (!cleanRef) {
      notify('Indique o código/referência da transferência.', 'error');
      return;
    }
    if (!receiptFile) {
      notify('Anexe a imagem do comprovativo de pagamento.', 'error');
      return;
    }

    setSubmitting(true);
    const receiptUrl = await uploadPaymentReceiptToSupabase(authUserId, receiptFile);
    setSubmitting(false);

    if (!receiptUrl) {
      notify(
        'Não foi possível enviar a imagem do comprovativo para o armazenamento. Verifique as permissões do bucket payments-receipts.',
        'error'
      );
      return;
    }

    const detailParts = [`${activeAccount.name} (${activeAccount.accountNumber})`, `Ref.: ${cleanRef}`];
    if (senderPhone.trim()) detailParts.push(`Origem: ${senderPhone.trim()}`);

    const paymentMethodId =
      paymentMethods.find((pm) => pm.id === activeAccount.id)?.id ?? undefined;

    const order = completeOrder({
      courseId: course.id,
      method: activeAccount.method,
      paymentMethodId,
      methodDetail: detailParts.join(' • '),
      couponCode: appliedCoupon?.code,
      receiptUrl,
      discountAmount: totalDiscount,
      amount: finalTotal,
    });

    navigate(`/confirmacao/${order.id}`);
  };

  return (
    <div className="bg-light-background text-light-on-background font-body min-h-screen flex flex-col">
      <header className="fixed top-0 inset-x-0 z-40 h-16 bg-light-surface-container-lowest border-b border-light-outline-variant px-4 sm:px-8 flex items-center justify-between">
        <Link
          to={`/cursos/${course.id}`}
          className="inline-flex items-center gap-2 text-light-on-surface-variant hover:text-light-primary font-body text-label-lg whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Voltar</span>
        </Link>
        <div className="flex items-center gap-2 text-light-secondary whitespace-nowrap">
          <Lock className="w-4 h-4" aria-hidden="true" />
          <span className="font-body text-label-lg">Pagamento manual verificado</span>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
        <div className="mb-8">
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
            Finalizar Matrícula
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Transfira o valor para uma das contas oficiais e anexe a imagem do comprovativo.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          {/* Seleção de método manual */}
          <section className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-6">
            <h2 className="font-headline text-title-lg text-light-on-surface">
              1. Escolha a conta para transferência
            </h2>

            <div
              className="grid grid-cols-1 sm:grid-cols-3 gap-3"
              role="radiogroup"
              aria-label="Métodos de pagamento"
            >
              {availableAccounts.map((acc) => {
                const Icon = acc.method === 'bank' ? Landmark : Smartphone;
                const active = activeAccount.method === acc.method;
                return (
                  <label
                    key={acc.method}
                    className={`flex flex-col gap-1.5 p-4 rounded-md cursor-pointer transition-colors ${
                      active
                        ? 'border-2 border-light-primary bg-light-primary-container'
                        : 'border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Icon
                        className={`w-5 h-5 shrink-0 ${
                          acc.method === 'emola'
                            ? 'text-warning'
                            : acc.method === 'bank'
                              ? 'text-light-on-surface-variant'
                              : 'text-light-primary'
                        }`}
                        aria-hidden="true"
                      />
                      <input
                        type="radio"
                        name="payment_method"
                        value={acc.method}
                        checked={active}
                        onChange={() => setSelectedMethod(acc.method)}
                        className="text-light-primary focus:ring-light-primary"
                      />
                    </div>
                    <p className="font-headline text-label-lg text-light-on-surface">
                      {acc.name}
                    </p>
                    <p className="font-mono text-xs text-light-on-surface-variant tabular-nums">
                      {acc.accountNumber}
                    </p>
                  </label>
                );
              })}
            </div>

            {/* Dados da conta selecionada */}
            <div className="p-5 rounded-md bg-light-surface border border-light-outline-variant flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-light-primary">
                    Dados para transferência • {activeAccount.name}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {activeAccount.provider}
                  </p>
                </div>
                <span className="font-mono text-title-md font-bold text-light-on-surface tabular-nums">
                  {formatMT(finalTotal)}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-light-outline-variant">
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-medium text-light-on-surface-variant">
                      {activeAccount.method === 'bank' ? 'Número da Conta BIM' : `Número ${activeAccount.name}`}
                    </p>
                    <p className="font-mono text-base font-bold text-light-on-surface tabular-nums">
                      {activeAccount.accountNumber}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(activeAccount.id, activeAccount.accountNumber)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-light-outline-variant bg-light-surface hover:bg-light-surface-container-low text-xs font-semibold text-light-on-surface shrink-0"
                  >
                    {copiedId === activeAccount.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-light-secondary" />
                        <span>Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copiar</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3 flex flex-col justify-center">
                  <p className="text-[11px] font-medium text-light-on-surface-variant">
                    Titular da conta
                  </p>
                  <p className="font-headline text-sm font-bold text-light-on-surface">
                    {activeAccount.holder}
                  </p>
                </div>
              </div>

              <p className="font-body text-body-sm text-light-on-surface-variant leading-relaxed">
                {activeAccount.instructions}
              </p>
            </div>

            {/* Upload de comprovativo em imagem + referência */}
            <div className="flex flex-col gap-4 pt-2 border-t border-light-outline-variant">
              <h3 className="font-headline text-title-md text-light-on-surface">
                2. Envie a imagem do comprovativo
              </h3>

              <div className="flex flex-col gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleReceiptChange}
                  className="sr-only"
                  aria-label="Anexar imagem do comprovativo"
                />

                {!receiptPreview ? (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full border-2 border-dashed border-light-outline-variant hover:border-light-primary hover:bg-light-primary-container/25 rounded-md p-6 flex flex-col items-center justify-center gap-2 text-center transition-colors"
                  >
                    <div className="w-11 h-11 rounded-full bg-light-primary-container text-light-primary flex items-center justify-center">
                      <Upload className="w-5 h-5" />
                    </div>
                    <p className="font-headline text-sm font-semibold text-light-on-surface">
                      Clique para anexar o comprovativo (imagem)
                    </p>
                    <p className="font-body text-xs text-light-on-surface-variant">
                      JPG, PNG ou WEBP • máximo 5 MB • guardado em payments-receipts
                    </p>
                  </button>
                ) : (
                  <div className="border border-light-outline-variant bg-light-surface rounded-md p-3 flex items-center gap-3">
                    <img
                      src={receiptPreview}
                      alt="Prévia do comprovativo de pagamento"
                      className="w-20 h-20 rounded-md object-cover border border-light-outline-variant shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-headline text-sm font-semibold text-light-on-surface truncate flex items-center gap-1.5">
                        <ImageIcon className="w-4 h-4 text-light-secondary shrink-0" />
                        <span className="truncate">{receiptFile?.name}</span>
                      </p>
                      <p className="font-body text-xs text-light-on-surface-variant mt-0.5">
                        {receiptFile ? `${(receiptFile.size / 1024).toFixed(0)} KB` : ''} • Pronto para envio
                      </p>
                      <div className="mt-2 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="text-xs font-semibold text-light-primary hover:underline"
                        >
                          Trocar imagem
                        </button>
                        <button
                          type="button"
                          onClick={handleClearReceipt}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-danger hover:underline"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remover</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-lg text-light-on-surface">
                  Código / Referência da transação (SMS ou comprovativo) *
                </span>
                <input
                  type="text"
                  required
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder="Ex.: ID do SMS M-Pesa/e-Mola ou referência bancária"
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-mono text-body-md text-light-on-surface placeholder:font-body placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-lg text-light-on-surface">
                  Seu número ou nome do titular que transferiu (opcional)
                </span>
                <input
                  type="text"
                  value={senderPhone}
                  onChange={(e) => setSenderPhone(e.target.value)}
                  placeholder="Ex.: 84 xxx xxxx ou nome no comprovativo"
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                />
              </label>
            </div>
          </section>

          {/* Resumo do pedido */}
          <aside className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-5">
            <h2 className="font-headline text-title-lg text-light-on-surface">Resumo do pedido</h2>

            <div className="flex items-start gap-3.5 pb-4 border-b border-light-outline-variant">
              <SafeImage
                src={course.imageUrl}
                alt={course.title}
                className="w-20 h-14 object-cover rounded-sm border border-light-outline-variant shrink-0"
              />
              <div>
                <h3 className="font-headline text-title-md text-light-on-surface">
                  {course.title}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Por {course.instructor} • Acesso vitalício
                </p>
              </div>
            </div>

            {/* Cupom de desconto */}
            <div className="flex flex-col gap-1.5">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Cupom de desconto"
                  className="min-w-0 flex-1 rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-sm text-light-on-surface focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="shrink-0 px-4 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-label-lg hover:bg-light-surface-container-low"
                >
                  Aplicar
                </button>
              </div>
              {couponError && (
                <p className="font-body text-label-sm text-light-error">{couponError}</p>
              )}
              {appliedCoupon && (
                <div className="flex items-center justify-between gap-2">
                  <p className="font-body text-label-sm text-light-secondary">
                    {autoCoupon ? 'Desconto automático' : 'Cupom'} {appliedCoupon.code} aplicado (
                    {appliedCoupon.type === 'percent'
                      ? `${appliedCoupon.value}%`
                      : `${appliedCoupon.value} MT`}
                    ).
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      if (manualCoupon) {
                        setAppliedCouponCode(null);
                      } else {
                        setAutoCouponDismissed(true);
                      }
                    }}
                    className="text-[11px] text-light-outline hover:text-danger underline shrink-0"
                  >
                    Remover
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2.5 pt-2 border-t border-light-outline-variant font-body text-body-md">
              <div className="flex items-center justify-between text-light-on-surface-variant">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatMT(subtotal)}</span>
              </div>
              {promoDiscount > 0 && (
                <div className="flex items-center justify-between text-light-secondary">
                  <span>Desconto promocional</span>
                  <span className="font-mono tabular-nums">-{formatMT(promoDiscount)}</span>
                </div>
              )}
              {couponDiscount > 0 && appliedCoupon && (
                <div className="flex items-center justify-between text-light-secondary">
                  <span>Cupom ({appliedCoupon.code})</span>
                  <span className="font-mono tabular-nums">-{formatMT(couponDiscount)}</span>
                </div>
              )}
              <div className="flex items-center justify-between pt-3 border-t border-light-outline-variant font-headline text-title-lg text-light-on-surface">
                <span>Total a transferir</span>
                <span className="font-mono tabular-nums">{formatMT(finalTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 bg-accent text-on-accent py-3 rounded-md font-body text-label-lg shadow-sm hover:opacity-90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary focus-visible:ring-offset-2"
            >
              <span>{submitting ? 'A enviar comprovativo...' : 'Enviar comprovativo e concluir pedido'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <p className="font-body text-body-sm text-center text-light-on-surface-variant flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-light-secondary shrink-0" aria-hidden="true" />
              <span>O acesso é liberado após validação do comprovativo</span>
            </p>
          </aside>
        </form>
      </main>
    </div>
  );
}
