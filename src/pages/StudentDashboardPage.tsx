import { Award, Clock, Flame, Lock, Play, PlayCircle, Plus, Trophy } from 'lucide-react';
import { useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { StatCard } from '../components/StatCard';
import { StudentLayout } from '../components/StudentLayout';
import { useApp } from '../context/AppContext';
import { Link } from '../lib/router';

type CourseTab = 'all' | 'active' | 'done';

export function StudentDashboardPage() {
  const {
    user,
    courses,
    enrollments,
    certificates,
    getCourseProgress,
    getTotalStudiedMinutes,
    studyStreakDays,
    unlockedBadges,
  } = useApp();
  const [tab, setTab] = useState<CourseTab>('all');

  const enrolledItems = enrollments
    .map((enrollment) => {
      const course = courses.find((c) => c.id === enrollment.courseId);
      if (!course) return null;
      const progress = getCourseProgress(course.id);
      const lastLesson =
        course.modules
          .flatMap((m, mIdx) =>
            m.lessons.map((l, lIdx) => ({
              ...l,
              modLabel: `Módulo ${mIdx + 1}`,
              idx: `${mIdx + 1}.${lIdx + 1}`,
            }))
          )
          .find((l) => l.id === enrollment.lastLessonId) ??
        course.modules[0]?.lessons.map((l) => ({ ...l, modLabel: 'Módulo 1', idx: '1.1' }))[0];
      return { course, enrollment, progress, lastLesson };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const primaryItem = enrolledItems.find((i) => i.progress.percent < 100) ?? enrolledItems[0];
  const firstName = user.name.split(' ')[0] || 'Aluno';

  const studiedMinutes = getTotalStudiedMinutes();
  const studiedHours = Math.floor(studiedMinutes / 60);
  const studiedRemMins = studiedMinutes % 60;
  const studiedLabel = studiedHours > 0 ? `${studiedHours}h ${studiedRemMins}m` : `${studiedRemMins}m`;

  const visibleItems = enrolledItems.filter((item) => {
    if (tab === 'active') return item.progress.percent < 100;
    if (tab === 'done') return item.progress.percent >= 100;
    return true;
  });

  return (
    <StudentLayout title="Início">
      <div className="w-full flex flex-col gap-6 sm:gap-8">
        <div className="flex items-center justify-end">
          <Link
            to="/cursos"
            className="inline-flex items-center gap-2 bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface px-3.5 py-2 rounded-md font-body text-label-md hover:bg-light-surface-container-low whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Novos Cursos</span>
          </Link>
        </div>

        {/* Card de boas-vindas */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Olá, {firstName}. Bom regresso aos estudos!
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {primaryItem
                ? `Continue o curso ${primaryItem.course.title} (${primaryItem.progress.completed}/${primaryItem.progress.total} aulas concluídas).`
                : 'Explore o catálogo para iniciar a sua primeira formação hoje.'}
            </p>
          </div>
          <Link
            to={primaryItem ? `/aula/${primaryItem.course.id}` : '/cursos'}
            className="inline-flex items-center justify-center gap-2 bg-light-primary text-light-on-primary px-5 py-2.5 rounded-md font-body text-label-lg shadow-sm hover:opacity-90 shrink-0 whitespace-nowrap"
          >
            <Play className="w-4 h-4" aria-hidden="true" />
            <span>{primaryItem ? 'Retomar aula' : 'Explorar cursos'}</span>
          </Link>
        </section>

        {/* Resumo dinâmico de progresso */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          <StatCard
            icon={PlayCircle}
            label="Cursos inscritos"
            value={enrolledItems.length}
            tone="primary"
          />
          <StatCard
            icon={Clock}
            label="Tempo concluído"
            value={studiedLabel}
            tone="secondary"
          />
          <StatCard
            icon={Award}
            label="Certificados"
            value={certificates.length}
            tone="primary"
          />
        </section>

        {/* Gamificação leve: sequência de estudo e medalhas */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 shadow-sm flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-light-outline-variant pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-md bg-warning-container text-on-warning-container flex items-center justify-center shrink-0">
                <Flame className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-headline text-title-md text-light-on-surface">
                  Ritmo de Estudo
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {studyStreakDays} {studyStreakDays === 1 ? 'dia seguido' : 'dias seguidos'} a estudar • {studiedLabel} acumuladas
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-accent-subtle text-on-accent-subtle font-body text-label-md font-semibold tabular-nums">
              <Trophy className="w-4 h-4" aria-hidden="true" />
              <span>
                {unlockedBadges.filter((b) => b.unlocked).length}/{unlockedBadges.length} medalhas
              </span>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {unlockedBadges.map((badge) => (
              <div
                key={badge.id}
                className={`p-3.5 rounded-md border flex items-start gap-3 ${
                  badge.unlocked
                    ? 'border-light-secondary bg-light-surface-container-low'
                    : 'border-light-outline-variant bg-light-surface opacity-70'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-md flex items-center justify-center shrink-0 ${
                    badge.unlocked
                      ? 'bg-accent text-on-accent'
                      : 'bg-light-surface-container text-light-outline'
                  }`}
                >
                  {badge.unlocked ? (
                    <Award className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Lock className="w-4 h-4" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="font-headline text-label-lg text-light-on-surface truncate">
                    {badge.title}
                  </p>
                  <p className="font-body text-label-sm text-light-on-surface-variant leading-snug">
                    {badge.subtitle}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Meus cursos com filtros */}
        <section className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-headline text-title-lg text-light-on-surface">Meus Cursos</h2>
            <div className="inline-flex items-center bg-light-surface-container-low border border-light-outline-variant rounded-md p-1 gap-1">
              {(
                [
                  { id: 'all', label: 'Todos' },
                  { id: 'active', label: 'Em curso' },
                  { id: 'done', label: 'Concluídos' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTab(opt.id)}
                  className={`px-3 py-1 rounded-sm text-xs font-semibold transition-colors whitespace-nowrap ${
                    tab === opt.id
                      ? 'bg-light-surface-container-lowest text-light-on-surface shadow-xs'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {visibleItems.length === 0 ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-8 text-center">
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Nenhum curso encontrado neste filtro.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {visibleItems.map(({ course, progress, lastLesson }, idx) => (
                <article
                  key={course.id}
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden shadow-sm flex flex-col h-full"
                >
                  <div className="aspect-video bg-light-surface-container-low">
                    <SafeImage
                      src={course.imageUrl}
                      alt={course.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 flex flex-col gap-3 flex-1">
                    <div>
                      <span className="font-body text-label-md text-light-primary">
                        {lastLesson
                          ? `${lastLesson.modLabel} • Aula ${lastLesson.idx}`
                          : course.category}
                      </span>
                      <h3 className="font-headline text-title-md text-light-on-surface mt-0.5">
                        {course.title}
                      </h3>
                    </div>
                    <div className="mt-auto flex flex-col gap-1.5">
                      <div className="flex items-center justify-between font-body text-body-sm">
                        <span className="text-light-on-surface-variant">Progresso</span>
                        <span className="font-semibold text-light-on-surface tabular-nums">
                          {progress.percent}%
                        </span>
                      </div>
                      <div className="w-full h-2 bg-light-surface-container rounded-sm overflow-hidden">
                        <div
                          className="h-full bg-accent rounded-sm transition-all duration-300"
                          style={{ width: `${progress.percent}%` }}
                        />
                      </div>
                    </div>
                  </div>
                  <footer className="px-4 py-3 border-t border-light-outline-variant">
                    <Link
                      to={`/aula/${course.id}`}
                      className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md font-body text-label-lg transition-colors ${
                        idx === 0
                          ? 'bg-light-primary text-light-on-primary hover:opacity-90'
                          : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
                      }`}
                    >
                      <Play className="w-4 h-4" aria-hidden="true" />
                      <span>{progress.percent >= 100 ? 'Rever curso' : 'Retomar aula'}</span>
                    </Link>
                  </footer>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </StudentLayout>
  );
}
