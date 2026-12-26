import React, { useMemo, useState } from 'react';
import { Award, MessageSquare, Send, Users } from 'lucide-react';
import { AdminLayout } from '../components/AdminLayout';
import { StatCard } from '../components/StatCard';
import { useApp } from '../context/AppContext';

export function AdminStudentsPage() {
  const {
    courses,
    orders,
    platformUsers,
    replyToComment,
    notify,
  } = useApp();
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [filterText, setFilterText] = useState('');

  // Agregação de matrículas reais da sessão + alunos de pedidos aprovados
  const studentRows = useMemo(() => {
    const rows: {
      id: string;
      studentName: string;
      studentEmail: string;
      courseTitle: string;
      completed: number;
      total: number;
      percent: number;
      quizCount: number;
    }[] = [];

    platformUsers
      .filter((platformUser) => platformUser.role === 'student')
      .forEach((platformUser) => {
        platformUser.enrollments.forEach((enr) => {
          const course = courses.find((c) => c.id === enr.courseId);
          if (!course) return;
          const total = course.modules.reduce(
            (acc, m) => acc + m.lessons.length,
            0
          );
          const completed = enr.completedLessonIds.length;
          const percent =
            total > 0
              ? Math.min(100, Math.round((completed / total) * 100))
              : 0;
          rows.push({
            id: `enr-${platformUser.id}-${enr.courseId}`,
            studentName: platformUser.name,
            studentEmail: platformUser.email,
            courseTitle: course.title,
            completed,
            total,
            percent,
            quizCount: Object.keys(enr.quizScores ?? {}).length,
          });
        });
      });

    orders
      .filter((o) => o.status === 'Aprovado')
      .forEach((order) => {
        const exists = rows.some(
          (row) =>
            row.studentEmail.toLowerCase() === order.studentEmail.toLowerCase() &&
            row.courseTitle === order.courseTitle
        );
        if (exists) return;
        const course = courses.find((c) => c.id === order.courseId);
        const total = course
          ? course.modules.reduce((acc, m) => acc + m.lessons.length, 0)
          : 0;
        rows.push({
          id: `ord-${order.id}`,
          studentName: order.studentName,
          studentEmail: order.studentEmail,
          courseTitle: order.courseTitle,
          completed: 0,
          total,
          percent: 0,
          quizCount: 0,
        });
      });

    const q = filterText.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.studentName.toLowerCase().includes(q) ||
        r.studentEmail.toLowerCase().includes(q) ||
        r.courseTitle.toLowerCase().includes(q)
    );
  }, [courses, orders, platformUsers, filterText]);

  // Agregação centralizada de todas as dúvidas / comentários
  const allComments = useMemo(() => {
    const items: {
      courseId: string;
      courseTitle: string;
      moduleId: string;
      lessonId: string;
      lessonTitle: string;
      commentId: string;
      author: string;
      content: string;
      createdAt: string;
      replyCount: number;
    }[] = [];

    courses.forEach((course) => {
      course.modules.forEach((mod) => {
        mod.lessons.forEach((lesson) => {
          lesson.comments.forEach((comment) => {
            items.push({
              courseId: course.id,
              courseTitle: course.title,
              moduleId: mod.id,
              lessonId: lesson.id,
              lessonTitle: lesson.title,
              commentId: comment.id,
              author: comment.author,
              content: comment.content,
              createdAt: comment.createdAt,
              replyCount: comment.replies?.length ?? 0,
            });
          });
        });
      });
    });

    return items.sort((a, b) => a.replyCount - b.replyCount);
  }, [courses]);

  const unansweredCount = allComments.filter((c) => c.replyCount === 0).length;
  const avgCompletion =
    studentRows.length > 0
      ? Math.round(studentRows.reduce((acc, r) => acc + r.percent, 0) / studentRows.length)
      : 0;

  const handleReplySubmit = (
    e: React.FormEvent,
    item: (typeof allComments)[number]
  ) => {
    e.preventDefault();
    const text = (replyDrafts[item.commentId] ?? '').trim();
    if (!text) return;
    replyToComment(
      item.courseId,
      item.moduleId,
      item.lessonId,
      item.commentId,
      text,
      'instructor'
    );
    setReplyDrafts((prev) => ({ ...prev, [item.commentId]: '' }));
    notify('Resposta enviada e aluno notificado.');
  };

  return (
    <AdminLayout title="Alunos">
      <div className="w-full flex flex-col gap-6 sm:gap-8">
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          <StatCard
            icon={Users}
            label="Matrículas acompanhadas"
            value={studentRows.length}
            tone="primary"
          />
          <StatCard
            icon={Award}
            label="Conclusão média"
            value={`${avgCompletion}%`}
            tone="secondary"
          />
          <StatCard
            icon={MessageSquare}
            label="Dúvidas pendentes"
            value={unansweredCount}
            tone="warning"
          />
        </section>

        {/* Progresso individual dos alunos */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden">
          <div className="p-5 border-b border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Progresso dos Alunos
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Acompanhe a conclusão de aulas e avaliações de cada matrícula.
              </p>
            </div>
            <input
              type="search"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filtrar aluno ou curso..."
              className="w-full sm:w-60 rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-1.5 font-body text-body-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b border-light-outline-variant bg-light-surface font-body text-label-md text-light-on-surface-variant">
                  <th className="py-3 px-5">Aluno</th>
                  <th className="py-3 px-4">Curso</th>
                  <th className="py-3 px-4">Aulas</th>
                  <th className="py-3 px-4">Progresso</th>
                  <th className="py-3 px-5 text-right">Quizzes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
                {studentRows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-light-on-surface-variant">
                      Nenhum aluno encontrado.
                    </td>
                  </tr>
                ) : (
                  studentRows.map((row) => (
                    <tr key={row.id} className="hover:bg-light-surface">
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <p className="font-semibold text-light-on-surface">{row.studentName}</p>
                        <p className="text-xs text-light-on-surface-variant">{row.studentEmail}</p>
                      </td>
                      <td className="py-3.5 px-4 text-light-on-surface">{row.courseTitle}</td>
                      <td className="py-3.5 px-4 font-mono tabular-nums text-light-on-surface-variant whitespace-nowrap">
                        {row.completed}/{row.total}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5 min-w-[140px]">
                          <div className="flex-1 h-2 bg-light-surface-container rounded-sm overflow-hidden">
                            <div
                              className="h-full bg-accent rounded-sm transition-all duration-300"
                              style={{ width: `${row.percent}%` }}
                            />
                          </div>
                          <span className="font-mono text-xs font-semibold tabular-nums text-light-on-surface w-9 text-right">
                            {row.percent}%
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono tabular-nums text-light-on-surface-variant whitespace-nowrap">
                        {row.quizCount}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Central de dúvidas dos alunos */}
        <section
          id="duvidas"
          className="scroll-mt-24 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 shadow-sm flex flex-col gap-5"
        >
          <div className="border-b border-light-outline-variant pb-4">
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Dúvidas Centralizadas
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Responda diretamente às perguntas de todas as aulas como instrutor.
            </p>
          </div>

          {allComments.length === 0 ? (
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Ainda não existem dúvidas registadas nas aulas.
            </p>
          ) : (
            <div className="flex flex-col gap-4">
              {allComments.map((item) => (
                <article
                  key={`${item.courseId}-${item.commentId}`}
                  className="p-4 rounded-md border border-light-outline-variant bg-light-surface flex flex-col gap-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-headline font-semibold text-light-on-surface">
                        {item.author}
                      </span>
                      <span className="text-light-outline">•</span>
                      <span className="text-light-primary font-medium">{item.courseTitle}</span>
                      <span className="text-light-outline">•</span>
                      <span className="text-light-on-surface-variant">{item.lessonTitle}</span>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-sm font-body text-label-sm font-semibold whitespace-nowrap ${
                        item.replyCount === 0
                          ? 'bg-warning-container text-on-warning-container'
                          : 'bg-accent-subtle text-on-accent-subtle'
                      }`}
                    >
                      {item.replyCount === 0
                        ? 'Pendente'
                        : `${item.replyCount} ${item.replyCount === 1 ? 'resposta' : 'respostas'}`}
                    </span>
                  </div>

                  <p className="font-body text-body-sm text-light-on-surface leading-relaxed">
                    {item.content}
                  </p>

                  <form
                    onSubmit={(e) => handleReplySubmit(e, item)}
                    className="flex flex-col sm:flex-row gap-2 pt-1"
                  >
                    <input
                      type="text"
                      value={replyDrafts[item.commentId] ?? ''}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({
                          ...prev,
                          [item.commentId]: e.target.value,
                        }))
                      }
                      placeholder="Escreva a sua resposta como instrutor..."
                      className="flex-1 rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-1.5 bg-light-primary text-light-on-primary px-4 py-2 rounded-md font-body text-label-md hover:opacity-90 whitespace-nowrap"
                    >
                      <Send className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Responder</span>
                    </button>
                  </form>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </AdminLayout>
  );
}
