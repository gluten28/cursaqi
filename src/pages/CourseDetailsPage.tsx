import { useState } from 'react';
import {
  Award,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  FileDown,
  FileText,
  Infinity as InfinityIcon,
  Play,
  PlayCircle,
  Share2,
  ShieldCheck,
  Star,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { CourseCard } from '../components/CourseCard';
import { PublicLayout } from '../components/PublicLayout';
import { SafeImage } from '../components/SafeImage';
import { formatMT, useApp } from '../context/AppContext';
import { Link, useRouter } from '../lib/router';
import { extractWistiaId } from '../lib/supabase';

export function CourseDetailsPage({ courseId }: { courseId: string }) {
  const {
    courses,
    enrollments,
    favorites,
    reviews,
    toggleFavorite,
    enrollInCourse,
    addCourseReview,
    getEffectivePrice,
    notify,
  } = useApp();
  const { navigate } = useRouter();
  const [previewLesson, setPreviewLesson] = useState<{
    title: string;
    wistiaUrl: string;
    duration: string;
  } | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const course = courses.find((c) => c.id === courseId) ?? courses[0];
  const isEnrolled = enrollments.some((e) => e.courseId === course.id);
  const isFavorite = favorites.includes(course.id);
  const courseReviews = reviews.filter((r) => r.courseId === course.id);
  const relatedCourses = courses
    .filter((c) => c.id !== course.id)
    .sort((a, b) => (a.category === course.category ? -1 : b.category === course.category ? 1 : 0))
    .slice(0, 3);

  const totalLessons = course.modules.reduce((acc, m) => acc + m.lessons.length, 0);
  const firstLesson = course.modules[0]?.lessons[0];
  const prerequisites =
    course.prerequisites && course.prerequisites.length > 0
      ? course.prerequisites
      : [
          'Acesso a um computador ou telemóvel com ligação à internet',
          'Conhecimentos básicos de informática e navegação web',
          'Vontade de praticar com exercícios e projetos reais',
        ];
  const openLessonPreview = (lesson?: { title: string; wistiaUrl: string; duration: string }) => {
    const target = lesson ?? firstLesson;
    if (!target) {
      setPreviewLesson({
        title: course.title,
        wistiaUrl: 'https://cursaqi.wistia.com/medias/preview',
        duration: '05:00',
      });
      return;
    }
    setPreviewLesson({
      title: target.title,
      wistiaUrl: target.wistiaUrl,
      duration: target.duration,
    });
  };

  const handleShareCourse = () => {
    const shareUrl = `${window.location.origin}/#/cursos/${course.id}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    notify('Link do curso copiado para partilha!');
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    addCourseReview(course.id, reviewRating, reviewComment);
    setReviewComment('');
    setReviewRating(5);
  };

  const handleEnrollAction = () => {
    if (isEnrolled) {
      navigate(`/aula/${course.id}`);
      return;
    }
    if (course.price === 0) {
      enrollInCourse(course.id);
      navigate(`/aula/${course.id}`);
      return;
    }
    navigate(`/checkout/${course.id}`);
  };

  return (
    <PublicLayout>
      {/* Cabeçalho do Curso */}
      <section className="bg-light-surface-container-lowest border-b border-light-outline-variant py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 flex flex-col gap-4">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 font-body text-body-sm text-light-on-surface-variant"
            >
              <Link to="/cursos" className="hover:text-light-primary">
                Cursos
              </Link>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="text-light-on-surface font-medium">{course.category}</span>
            </nav>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              {course.title}
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose">
              {course.shortDescription}
            </p>
            <div className="flex flex-wrap items-center gap-6 pt-1">
              <div className="flex items-center gap-1.5">
                <Star className="w-4 h-4 text-warning fill-warning" aria-hidden="true" />
                <span className="font-body text-label-lg text-light-on-surface tabular-nums">
                  {course.rating.toFixed(1).replace('.', ',')}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                  ({course.reviewCount} avaliações)
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-light-on-surface-variant">
                <Users className="w-4 h-4" aria-hidden="true" />
                <span className="font-body text-body-sm tabular-nums">
                  {course.enrolledCount.toLocaleString('pt-PT').replace(/\s/g, '.')} alunos
                  matriculados
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-light-on-surface-variant">
                <UserCheck className="w-4 h-4" aria-hidden="true" />
                <span className="font-body text-body-sm">
                  Instrutor:{' '}
                  <strong className="text-light-on-surface font-semibold">
                    {course.instructor}
                  </strong>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Conteúdo + Card Flutuante Lateral */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Coluna Principal */}
          <div className="lg:col-span-8 flex flex-col gap-10 order-2 lg:order-1">
            {/* O que você vai aprender */}
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                O que você vai aprender
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {course.learningOutcomes.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="w-5 h-5 text-light-secondary shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span className="font-body text-body-md text-light-on-surface">{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Requisitos prévios */}
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-3">
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Requisitos prévios
              </h2>
              <ul className="space-y-2 list-disc list-inside font-body text-body-md text-light-on-surface-variant">
                {prerequisites.map((req) => (
                  <li key={req}>{req}</li>
                ))}
              </ul>
            </section>

            {/* Conteúdo Programático */}
            <section className="flex flex-col gap-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Conteúdo programático
                </h2>
                <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                  {course.modules.length} módulos • {totalLessons} aulas •{' '}
                  {course.totalDurationLabel} no total
                </span>
              </div>

              <div className="border border-light-outline-variant rounded-md divide-y divide-light-outline-variant bg-light-surface-container-lowest overflow-hidden">
                {(() => {
                  let runningIdx = 0;
                  return course.modules.map((mod, idx) => (
                    <details key={mod.id} open={idx === 0} className="group">
                      <summary className="flex items-center justify-between gap-4 px-5 py-4 cursor-pointer list-none hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary">
                        <div className="flex items-center gap-3 min-w-0">
                          <ChevronDown
                            className="w-4 h-4 text-light-on-surface-variant transition-transform group-open:rotate-180 shrink-0"
                            aria-hidden="true"
                          />
                          <span className="font-headline text-title-md text-light-on-surface">
                            {mod.title}
                          </span>
                        </div>
                        <span className="font-mono text-body-sm text-light-on-surface-variant tabular-nums shrink-0">
                          {mod.durationLabel}
                        </span>
                      </summary>
                      <div className="px-5 pb-4 pt-2 flex flex-col gap-2.5 bg-light-surface border-t border-light-outline-variant">
                        {mod.lessons.map((lesson) => {
                          const globalIndex = runningIdx++;
                          const isFreePreview = Boolean(lesson.isPreview) || globalIndex < 2;
                          return (
                            <div
                              key={lesson.id}
                              className="flex items-center justify-between gap-3 py-1"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                {lesson.type === 'pdf' ? (
                                  <FileText
                                    className="w-4 h-4 text-light-outline shrink-0"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <PlayCircle
                                    className={`w-4 h-4 shrink-0 ${
                                      isFreePreview ? 'text-light-primary' : 'text-light-outline'
                                    }`}
                                    aria-hidden="true"
                                  />
                                )}
                                <span className="font-body text-body-md text-light-on-surface truncate">
                                  {lesson.title}
                                </span>
                                {isFreePreview && (
                                  <button
                                    type="button"
                                    onClick={() => openLessonPreview(lesson)}
                                    className="px-2 py-0.5 rounded-sm bg-accent-subtle text-on-accent-subtle font-body text-label-sm font-semibold hover:opacity-85 whitespace-nowrap shrink-0"
                                  >
                                    Grátis
                                  </button>
                                )}
                              </div>
                              <div className="flex items-center gap-3 shrink-0">
                                {isFreePreview && (
                                  <button
                                    type="button"
                                    onClick={() => openLessonPreview(lesson)}
                                    className="hidden sm:inline font-body text-label-sm text-light-primary hover:underline"
                                  >
                                    Pré-visualizar
                                  </button>
                                )}
                                <span className="font-mono text-body-sm text-light-on-surface-variant tabular-nums shrink-0">
                                  {lesson.duration}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </details>
                  ));
                })()}
              </div>
            </section>

            {/* Perfil do Instrutor */}
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col sm:flex-row items-start gap-5">
              {course.instructorAvatar ? (
                <SafeImage
                  src={course.instructorAvatar}
                  alt={course.instructor}
                  className="w-20 h-20 rounded-full object-cover shrink-0"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center font-headline text-headline-md shrink-0">
                  {course.instructor
                    .split(' ')
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join('')}
                </div>
              )}
              <div className="flex flex-col gap-2">
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  {course.instructor}
                </h2>
                <p className="font-body text-body-sm text-light-primary font-medium">
                  {course.instructorRole}
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {course.instructorBio}
                </p>
              </div>
            </section>

            {/* Avaliações dos Alunos */}
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant pb-3">
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  Avaliações dos Alunos
                </h2>
                <span className="inline-flex items-center gap-1.5 font-mono text-body-sm text-light-on-surface-variant tabular-nums">
                  <Star className="w-4 h-4 text-warning fill-warning" />
                  <strong className="text-light-on-surface">
                    {course.rating.toFixed(1).replace('.', ',')}
                  </strong>
                  <span>({course.reviewCount})</span>
                </span>
              </div>

              <form onSubmit={handleSubmitReview} className="bg-light-surface border border-light-outline-variant rounded-md p-4 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-body text-label-lg text-light-on-surface">
                    Deixe a sua avaliação
                  </span>
                  <div className="flex items-center gap-1" role="radiogroup" aria-label="Classificação">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        aria-label={`${star} estrela${star > 1 ? 's' : ''}`}
                        className="p-0.5 hover:scale-110 transition-transform"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            star <= reviewRating
                              ? 'text-warning fill-warning'
                              : 'text-light-outline-variant'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  rows={2}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Partilhe o que achou deste curso..."
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-3 font-body text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="bg-light-primary hover:bg-primary-hover text-white px-4 py-2 rounded-md font-body text-label-md transition-colors"
                  >
                    Publicar Avaliação
                  </button>
                </div>
              </form>

              {courseReviews.length === 0 ? (
                <p className="text-sm text-light-on-surface-variant">
                  Ainda não existem comentários escritos neste curso. Seja o primeiro a avaliar!
                </p>
              ) : (
                <div className="space-y-3">
                  {courseReviews.map((rev) => (
                    <article
                      key={rev.id}
                      className="p-4 rounded-md border border-light-outline-variant bg-light-surface flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-headline text-label-lg text-light-on-surface">
                          {rev.author}
                        </span>
                        <span className="font-mono text-label-sm text-light-outline tabular-nums">
                          {rev.createdAt}
                        </span>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < rev.rating
                                ? 'text-warning fill-warning'
                                : 'text-light-outline-variant'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-sm text-light-on-surface-variant leading-relaxed">
                        {rev.comment}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Card flutuante lateral de compra */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 order-1 lg:order-2">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden">
              <button
                type="button"
                onClick={() => openLessonPreview(firstLesson)}
                className="w-full aspect-video relative bg-light-on-surface overflow-hidden group cursor-pointer block text-left"
              >
                <SafeImage
                  src={course.imageUrl}
                  alt={`Prévia do curso ${course.title}`}
                  className="w-full h-full object-cover opacity-90 group-hover:scale-[1.03] transition-transform duration-300"
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-light-on-surface/40">
                  <div className="w-12 h-12 rounded-full bg-light-surface-container-lowest text-light-primary flex items-center justify-center shadow-sm">
                    <Play className="w-5 h-5 fill-light-primary ml-0.5" aria-hidden="true" />
                  </div>
                  <span className="font-body text-label-md text-light-on-primary bg-light-on-surface/80 px-2.5 py-1 rounded-sm">
                    Pré-visualizar curso
                  </span>
                </div>
              </button>

              <div className="p-6 flex flex-col gap-5">
                <div className="flex items-baseline justify-between gap-2">
                  {(() => {
                    const pricing = getEffectivePrice(course);
                    return (
                      <div className="flex flex-col gap-1">
                        <div className="flex items-baseline gap-3">
                          <span
                            className={`font-headline text-headline-lg tabular-nums ${
                              pricing.finalPrice === 0 ? 'text-light-secondary' : 'text-light-on-surface'
                            }`}
                          >
                            {formatMT(pricing.finalPrice)}
                          </span>
                          {pricing.originalPrice > pricing.finalPrice && (
                            <span className="font-mono text-body-md text-light-outline line-through tabular-nums">
                              {formatMT(pricing.originalPrice)}
                            </span>
                          )}
                        </div>
                        {pricing.appliedCoupon && (
                          <span className="inline-flex items-center self-start px-2 py-0.5 rounded-sm bg-accent-subtle text-on-accent-subtle font-mono text-[11px] font-semibold">
                            Desconto automático ({pricing.appliedCoupon.code}): -{pricing.discountPercent}%
                          </span>
                        )}
                      </div>
                    );
                  })()}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={handleShareCourse}
                      aria-label="Partilhar curso"
                      title="Partilhar curso"
                      className="w-9 h-9 rounded-md border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-primary flex items-center justify-center transition-colors"
                    >
                      <Share2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(course.id)}
                      aria-label={isFavorite ? 'Remover dos favoritos' : 'Guardar nos favoritos'}
                      className={`w-9 h-9 rounded-md border flex items-center justify-center transition-colors ${
                        isFavorite
                          ? 'border-light-primary bg-light-primary-container text-light-primary'
                          : 'border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low'
                      }`}
                    >
                      <Bookmark
                        className={`w-4 h-4 ${isFavorite ? 'fill-light-primary' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleEnrollAction}
                  className="w-full inline-flex items-center justify-center gap-2 bg-accent text-on-accent px-5 py-3 rounded-md font-body text-label-lg shadow-sm hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary focus-visible:ring-offset-2 transition-colors duration-state-change"
                >
                  {isEnrolled ? (
                    <>
                      <Play className="w-4 h-4" aria-hidden="true" />
                      <span>Ir para a Sala de Aula</span>
                    </>
                  ) : course.price === 0 ? (
                    <span>Inscrever-se gratuitamente</span>
                  ) : (
                    <span>Matricular-se agora</span>
                  )}
                </button>

                <p className="font-body text-body-sm text-center text-light-on-surface-variant flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-light-secondary shrink-0" aria-hidden="true" />
                  <span>Garantia de reembolso de 7 dias</span>
                </p>

                <div className="border-t border-light-outline-variant pt-4 flex flex-col gap-2.5">
                  <h3 className="font-headline text-label-lg text-light-on-surface">
                    Este curso inclui:
                  </h3>
                  <ul className="flex flex-col gap-2 font-body text-body-sm text-light-on-surface-variant">
                    <li className="flex items-center gap-2.5">
                      <Award className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
                      <span>{course.includes[0] ?? 'Certificado de participação na plataforma CursaQI'}</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <InfinityIcon
                        className="w-4 h-4 text-light-primary shrink-0"
                        aria-hidden="true"
                      />
                      <span>
                        {course.includes[1] ?? 'Acesso vitalício em computador e telemóvel'}
                      </span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <FileDown className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
                      <span>
                        {course.includes[2] ?? 'Materiais em PDF e código-fonte completo'}
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Cursos Relacionados */}
        {relatedCourses.length > 0 && (
          <section className="mt-14 pt-10 border-t border-light-outline-variant flex flex-col gap-6">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Cursos Relacionados
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {relatedCourses.map((rel) => (
                <CourseCard key={rel.id} course={rel} showHours />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Modal de Pré-visualização (sem necessidade de login) */}
      {previewLesson && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Aula demonstrativa gratuita"
          className="fixed inset-0 z-50 bg-light-on-surface/70 flex items-center justify-center p-4"
          onClick={() => setPreviewLesson(null)}
        >
          <div
            className="w-full max-w-2xl bg-light-surface-container-lowest rounded-md border border-light-outline-variant shadow-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between gap-4">
              <div>
                <p className="font-body text-label-md text-light-secondary font-semibold">
                  Aula demonstrativa gratuita • {previewLesson.duration}
                </p>
                <h3 className="font-headline text-title-md text-light-on-surface">
                  {previewLesson.title}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Fechar pré-visualização"
                onClick={() => setPreviewLesson(null)}
                className="w-8 h-8 rounded-md flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-video bg-light-on-surface relative flex items-center justify-center">
              {extractWistiaId(previewLesson.wistiaUrl) ? (
                <iframe
                  title={previewLesson.title}
                  src={`https://fast.wistia.net/embed/iframe/${extractWistiaId(previewLesson.wistiaUrl)}?seo=false&videoFoam=true`}
                  allow="autoplay; fullscreen; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              ) : (
                <>
                  <SafeImage
                    src={course.imageUrl}
                    alt={course.title}
                    className="w-full h-full object-cover opacity-50"
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-light-on-primary px-6 text-center">
                    <span className="px-2.5 py-1 rounded-sm bg-accent text-on-accent font-body text-label-sm font-semibold">
                      Acesso aberto sem login ou pagamento
                    </span>
                    <p className="font-headline text-title-lg">
                      Prévia incorporada via Wistia Player
                    </p>
                    <p className="font-mono text-body-sm opacity-90">{previewLesson.wistiaUrl}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewLesson(null);
                        handleEnrollAction();
                      }}
                      className="mt-2 inline-flex items-center gap-2 bg-accent text-on-accent px-5 py-2.5 rounded-md font-body text-label-lg hover:opacity-90"
                    >
                      <span>{isEnrolled ? 'Abrir aula completa' : 'Matricular-se para ver tudo'}</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </PublicLayout>
  );
}
