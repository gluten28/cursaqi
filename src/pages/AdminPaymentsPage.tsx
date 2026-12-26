import React, { useMemo, useState } from 'react';
import { BarChart3, Check, Clock, Download, ExternalLink, Plus, Receipt, Search, Trash2, TrendingDown, X } from 'lucide-react';
import { AdminLayout } from '../components/AdminLayout';
import { StatCard } from '../components/StatCard';
import { formatMT, useApp } from '../context/AppContext';
import type { OrderStatus } from '../types';

type StatusFilter = 'Todos' | OrderStatus;

export function AdminPaymentsPage() {
  const {
    courses,
    enrollments,
    orders,
    coupons,
    updateOrderStatus,
    addCoupon,
    toggleCouponActive,
    deleteCoupon,
    notify,
  } = useApp();
  const [couponModalOpen, setCouponModalOpen] = useState(false);
  const [code, setCode] = useState('');
  const [type, setType] = useState<'percent' | 'fixed'>('percent');
  const [value, setValue] = useState('15');
  const [autoApply, setAutoApply] = useState(false);
  const [couponCourseId, setCouponCourseId] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('Todos');

  const revenueApproved = orders
    .filter((o) => o.status === 'Aprovado')
    .reduce((acc, o) => acc + o.amount, 0);
  const pendingCount = orders.filter((o) => o.status === 'Aguardando comprovativo').length;

  const bestSellingCourses = useMemo(() => {
    const sorted = [...courses]
      .map((course) => {
        const salesOrders = orders.filter(
          (o) => o.courseId === course.id && o.status === 'Aprovado'
        );
        return {
          id: course.id,
          title: course.title,
          enrolledCount: course.enrolledCount,
          revenue: salesOrders.reduce((acc, o) => acc + o.amount, 0),
        };
      })
      .sort((a, b) => b.enrolledCount - a.enrolledCount)
      .slice(0, 5);
    const maxEnrolled = Math.max(1, sorted[0]?.enrolledCount ?? 1);
    return sorted.map((c) => ({ ...c, barPercent: Math.round((c.enrolledCount / maxEnrolled) * 100) }));
  }, [courses, orders]);

  const dropOffStats = useMemo(() => {
    return courses.slice(0, 4).map((course) => {
      const enr = enrollments.find((e) => e.courseId === course.id);
      const totalLessons = course.modules.reduce((acc, m) => acc + m.lessons.length, 0);
      const completionRate =
        enr && totalLessons > 0
          ? Math.round((enr.completedLessonIds.length / totalLessons) * 100)
          : 0;
      const modDrop = course.modules[0]?.title ?? 'Módulo 1';
      return {
        id: course.id,
        title: course.title,
        completionRate,
        dropOffRate: enr ? Math.max(0, 100 - completionRate) : 0,
        criticalModule: modDrop,
      };
    });
  }, [courses, enrollments]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'Todos' && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        o.studentName.toLowerCase().includes(q) ||
        o.courseTitle.toLowerCase().includes(q) ||
        o.methodLabel.toLowerCase().includes(q)
      );
    });
  }, [orders, searchQuery, statusFilter]);

  const handleExportCsv = () => {
    const header = ['Pedido', 'Aluno', 'Email', 'Curso', 'Metodo', 'Valor_MT', 'Estado', 'Data'];
    const rows = filteredOrders.map((o) =>
      [o.id, o.studentName, o.studentEmail, o.courseTitle, o.methodLabel, o.amount, o.status, o.createdAt]
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(',')
    );
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cursaqi-pagamentos-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    notify('Relatório CSV exportado.');
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericVal = Math.max(1, Number(value.replace(/\D/g, '')) || 10);
    if (!code.trim()) return;
    await addCoupon({
      code: code.trim().toUpperCase(),
      type,
      value: type === 'percent' ? Math.min(100, numericVal) : numericVal,
      active: true,
      autoApply,
      courseId: couponCourseId || undefined,
      expiresAt: expiresAt || undefined,
    });
    setCode('');
    setValue('15');
    setAutoApply(false);
    setCouponCourseId('');
    setExpiresAt('');
    setCouponModalOpen(false);
  };

  return (
    <AdminLayout title="Pagamentos">
      <div className="w-full flex flex-col gap-6 sm:gap-8">
        {/* Resumo financeiro */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          <StatCard
            icon={Receipt}
            label="Receita aprovada"
            value={formatMT(revenueApproved)}
            tone="secondary"
          />
          <StatCard
            icon={Clock}
            label="Pendentes"
            value={pendingCount}
            tone="warning"
          />
          <StatCard
            icon={Check}
            label="Total de pedidos"
            value={orders.length}
            tone="primary"
          />
        </section>

        {/* Analytics e Relatórios */}
        <section
          id="analytics"
          className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-2 gap-6"
        >
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 shadow-sm flex flex-col gap-4">
            <div className="flex items-center gap-2.5 border-b border-light-outline-variant pb-3">
              <BarChart3 className="w-5 h-5 text-light-primary" aria-hidden="true" />
              <div>
                <h2 className="font-headline text-title-md text-light-on-surface">
                  Cursos Mais Vendidos
                </h2>
                <p className="font-body text-label-sm text-light-on-surface-variant">
                  Volume de matrículas e receita estimada em MT / MZN.
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-3.5">
              {bestSellingCourses.map((item) => (
                <div key={item.id} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-light-on-surface truncate">
                      {item.title}
                    </span>
                    <span className="font-mono tabular-nums text-light-on-surface-variant shrink-0">
                      {item.enrolledCount} alunos
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-light-surface-container rounded-sm overflow-hidden">
                    <div
                      className="h-full bg-light-primary rounded-sm transition-all duration-300"
                      style={{ width: `${item.barPercent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 shadow-sm flex flex-col gap-4">
            <div className="flex items-center gap-2.5 border-b border-light-outline-variant pb-3">
              <TrendingDown className="w-5 h-5 text-warning" aria-hidden="true" />
              <div>
                <h2 className="font-headline text-title-md text-light-on-surface">
                  Conclusão e Abandono
                </h2>
                <p className="font-body text-label-sm text-light-on-surface-variant">
                  Taxa de conclusão e módulo onde há maior saída de alunos.
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-3.5">
              {dropOffStats.map((stat) => (
                <div
                  key={stat.id}
                  className="p-3 rounded-md border border-light-outline-variant bg-light-surface flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-headline text-label-lg text-light-on-surface truncate">
                      {stat.title}
                    </span>
                    <span className="font-mono text-xs font-semibold tabular-nums text-light-secondary shrink-0">
                      {stat.completionRate}% conclusão
                    </span>
                  </div>
                  <div className="w-full h-2 bg-light-surface-container rounded-sm overflow-hidden">
                    <div
                      className="h-full bg-accent rounded-sm transition-all duration-300"
                      style={{ width: `${stat.completionRate}%` }}
                    />
                  </div>
                  <p className="font-body text-label-sm text-light-on-surface-variant">
                    Ponto crítico ({stat.dropOffRate}% abandono): {stat.criticalModule}
                  </p>
                </div>
              ))}
            </div>
          </article>
        </section>

        {/* Últimas Matrículas e Pagamentos */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden">
          <div className="p-5 border-b border-light-outline-variant flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Matrículas e Transações
            </h2>
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-light-outline absolute left-3 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Procurar aluno ou pedido..."
                  className="w-52 sm:w-56 rounded-md border border-light-outline-variant bg-light-surface pl-9 pr-3 py-1.5 font-body text-body-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                aria-label="Filtrar por estado"
                className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
              >
                <option value="Todos">Todos os estados</option>
                <option value="Aprovado">Aprovado</option>
                <option value="Aguardando comprovativo">Aguardando comprovativo</option>
                <option value="Recusado">Recusado</option>
              </select>
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low text-xs font-semibold text-light-on-surface whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5 text-light-primary" />
                <span>CSV</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-light-outline-variant bg-light-surface font-body text-label-md text-light-on-surface-variant">
                  <th className="py-3 px-5">Pedido / Aluno</th>
                  <th className="py-3 px-4">Curso</th>
                  <th className="py-3 px-4">Método</th>
                  <th className="py-3 px-4">Comprovativo</th>
                  <th className="py-3 px-4">Valor</th>
                  <th className="py-3 px-5">Estado</th>
                  <th className="py-3 px-5 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-light-on-surface-variant">
                      Nenhuma transação encontrada para os filtros aplicados.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => {
                    const approved = order.status === 'Aprovado';
                    const rejected = order.status === 'Recusado';
                    return (
                      <tr key={order.id} className="hover:bg-light-surface">
                        <td className="py-3.5 px-5 whitespace-nowrap">
                          <p className="font-semibold text-light-on-surface">{order.studentName}</p>
                          <p className="font-mono text-[11px] text-light-outline">{order.id}</p>
                        </td>
                        <td className="py-3.5 px-4 text-light-on-surface-variant">
                          {order.courseTitle}
                        </td>
                        <td className="py-3.5 px-4 text-light-on-surface whitespace-nowrap">
                          {order.methodLabel}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {order.receiptUrl ? (
                            <a
                              href={order.receiptUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-light-primary hover:underline"
                            >
                              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Ver imagem</span>
                            </a>
                          ) : (
                            <span className="text-xs text-light-outline">—</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-mono tabular-nums font-semibold whitespace-nowrap">
                          {formatMT(order.amount)}
                        </td>
                        <td className="py-3.5 px-5 whitespace-nowrap">
                          <span
                            className={`px-2.5 py-0.5 rounded-sm font-body text-label-md ${
                              approved
                                ? 'bg-accent-subtle text-on-accent-subtle'
                                : rejected
                                  ? 'bg-light-error-container text-light-on-error-container'
                                  : 'bg-warning-container text-on-warning-container'
                            }`}
                          >
                            {order.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                          {approved || rejected ? (
                            <span className="font-body text-label-sm text-light-outline">—</span>
                          ) : (
                            <div className="inline-flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => updateOrderStatus(order.id, 'Aprovado')}
                                className="inline-flex items-center gap-1 text-light-secondary font-body text-label-md hover:underline"
                              >
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Aprovar</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => updateOrderStatus(order.id, 'Recusado')}
                                className="inline-flex items-center gap-1 text-danger font-body text-label-md hover:underline"
                              >
                                <X className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Recusar</span>
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Gestão de Cupons */}
        <section
          id="cupons"
          className="scroll-mt-24 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Cupons de Desconto
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Crie códigos promocionais para campanhas e turmas corporativas.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCouponModalOpen(true)}
              className="inline-flex items-center gap-2 bg-accent text-on-accent px-4 py-2 rounded-md font-body text-label-lg shadow-sm hover:opacity-90 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Criar Cupom</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {coupons.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant sm:col-span-2">
                Ainda não existem cupons registados na base de dados.
              </p>
            ) : (
              coupons.map((cp) => {
                const linkedCourse = cp.courseId
                  ? courses.find((c) => c.id === cp.courseId)
                  : undefined;
                return (
                  <div
                    key={cp.id}
                    className="p-4 rounded-md border border-light-outline-variant bg-light-surface flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-mono text-title-md text-light-on-surface font-semibold">
                          {cp.code}
                        </p>
                        {cp.autoApply && (
                          <span className="px-1.5 py-0.5 rounded-sm bg-light-primary-container text-light-primary text-[10px] font-bold uppercase tracking-wide">
                            Automático
                          </span>
                        )}
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                        {cp.type === 'percent' ? `${cp.value}% de desconto` : `${cp.value} MT de desconto`}{' '}
                        • {cp.uses} usos
                      </p>
                      <p className="font-body text-[11px] text-light-outline mt-0.5 truncate">
                        {linkedCourse ? `Curso: ${linkedCourse.title}` : 'Todos os cursos'}
                        {cp.expiresAt ? ` • Até ${cp.expiresAt}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleCouponActive(cp.id)}
                        className={`px-2.5 py-0.5 rounded-sm font-body text-label-md transition-colors ${
                          cp.active
                            ? 'bg-accent-subtle text-on-accent-subtle'
                            : 'bg-light-surface-container text-light-on-surface-variant'
                        }`}
                      >
                        {cp.active ? 'Ativo' : 'Inativo'}
                      </button>
                      <button
                        type="button"
                        aria-label={`Remover cupom ${cp.code}`}
                        onClick={() => deleteCoupon(cp.id)}
                        className="p-1.5 rounded-md text-light-on-surface-variant hover:text-danger hover:bg-danger/10 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* Modal Criar Cupom */}
      {couponModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Criar cupom de desconto"
          className="fixed inset-0 z-50 bg-light-on-surface/70 flex items-center justify-center p-4"
          onClick={() => setCouponModalOpen(false)}
        >
          <form
            onSubmit={handleCreateCoupon}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-light-surface-container-lowest rounded-md border border-light-outline-variant shadow-lg p-6 flex flex-col gap-5"
          >
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h3 className="font-headline text-title-lg text-light-on-surface">
                Criar Cupom de Desconto
              </h3>
              <button
                type="button"
                aria-label="Fechar"
                onClick={() => setCouponModalOpen(false)}
                className="w-8 h-8 rounded-md flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-lg text-light-on-surface">Código</span>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="EX.: MATOLA15"
                className="w-full rounded-md border border-light-outline-variant px-3.5 py-2 font-mono text-body-md uppercase focus:border-light-primary focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-lg text-light-on-surface">Tipo</span>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as 'percent' | 'fixed')}
                  className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-sm focus:border-light-primary focus:outline-none"
                >
                  <option value="percent">Percentual (%)</option>
                  <option value="fixed">Valor fixo (MT)</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-lg text-light-on-surface">Valor</span>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  className="w-full rounded-md border border-light-outline-variant px-3.5 py-2 font-mono text-body-md tabular-nums focus:border-light-primary focus:outline-none"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-lg text-light-on-surface">Aplicar em</span>
                <select
                  value={couponCourseId}
                  onChange={(e) => setCouponCourseId(e.target.value)}
                  className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-sm focus:border-light-primary focus:outline-none"
                >
                  <option value="">Todos os cursos</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-lg text-light-on-surface">Validade (opcional)</span>
                <input
                  type="date"
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                  className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-sm focus:border-light-primary focus:outline-none"
                />
              </label>
            </div>

            <label className="flex items-start gap-2.5 p-3 rounded-md bg-light-surface border border-light-outline-variant cursor-pointer">
              <input
                type="checkbox"
                checked={autoApply}
                onChange={(e) => setAutoApply(e.target.checked)}
                className="mt-0.5 rounded-sm border-light-outline-variant text-light-primary focus:ring-light-primary"
              />
              <span className="font-body text-xs text-light-on-surface leading-relaxed">
                <strong>Aplicar automaticamente nos preços</strong> — o desconto aparece logo nos cartões, detalhes do curso e checkout sem precisar digitar o código.
              </span>
            </label>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCouponModalOpen(false)}
                className="px-4 py-2 rounded-md border border-light-outline-variant text-light-on-surface font-body text-label-lg hover:bg-light-surface-container-low"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="bg-accent text-on-accent px-5 py-2 rounded-md font-body text-label-lg hover:opacity-90"
              >
                Guardar Cupom
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminLayout>
  );
}
