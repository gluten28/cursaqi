import React from "react";
import { BookOpen, TrendingUp, CheckCircle2, Target, Play, Heart, Trash2 } from "lucide-react";
import { Course, CourseVideo, UserProfile } from "../types";

interface HomeDashboardViewProps {
  user: UserProfile;
  courses: Course[];
  videos: CourseVideo[];
  onViewCourseDetails: (course: Course) => void;
  onNavigateToView: (view: string) => void;
  onOpenStudyModal: (course: Course) => void;
  onToggleWishlist?: (courseId: string) => void;
}

export default function HomeDashboardView({
  user,
  courses,
  onViewCourseDetails,
  onNavigateToView,
  onOpenStudyModal,
  onToggleWishlist,
}: HomeDashboardViewProps) {
  const enrolledProgresses = user.enrolledCourseProgress || [];
  const enrolledCoursesData = enrolledProgresses
    .map((prog) => {
      const course = courses.find((c) => c.id === prog.courseId);
      return {
        progress: prog,
        course: course,
      };
    })
    .filter((item) => item.course !== undefined) as { progress: any; course: Course }[];

  const favoriteCourses = courses.filter((c) => user.favorites?.includes(c.id));

  const trackEntries = Object.values(user.quizAnswersTrack || {});
  const totalSolved = trackEntries.length;
  const correctCount = trackEntries.filter((a) => a.isCorrect).length;
  const incorrectCount = totalSolved - correctCount;
  const successRate =
    totalSolved > 0 ? Math.round((correctCount / totalSolved) * 100) : 0;

  const totalEnrolled = enrolledCoursesData.length;
  const averageProgress =
    totalEnrolled > 0
      ? Math.round(
          enrolledCoursesData.reduce((acc, curr) => acc + curr.progress.progress, 0) /
            totalEnrolled
        )
      : 0;

  return (
    <div className="w-full space-y-8 text-left font-sans" id="student-main-dashboard">
      {/* 1. Metric Stat Cards (Uniform Borders, Solid Icons, Rounded Corners) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="dashboard-stats-row">
        <div
          className="bg-white border border-slate-200 p-5 rounded-2xl shadow-2xs text-left flex items-start justify-between gap-3"
          id="metric-enrolls"
        >
          <div>
            <span className="text-xs font-medium text-slate-600 block">
              Cursos Inscritos
            </span>
            <div className="text-2xl sm:text-3xl font-display font-bold text-[#0a2540] mt-1">
              {totalEnrolled}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {totalEnrolled === 1 ? "1 curso ativo" : `${totalEnrolled} cursos ativos`}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#0a2540] text-white flex items-center justify-center shrink-0">
            <BookOpen className="h-5 w-5" />
          </div>
        </div>

        <div
          className="bg-white border border-slate-200 p-5 rounded-2xl shadow-2xs text-left flex items-start justify-between gap-3"
          id="metric-avg-progress"
        >
          <div className="flex-1 min-w-0">
            <span className="text-xs font-medium text-slate-600 block">
              Progresso Médio
            </span>
            <div className="text-2xl sm:text-3xl font-display font-bold text-[#0a2540] mt-1">
              {averageProgress}%
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mt-2">
              <div
                className="bg-[#0d9488] h-full rounded-full"
                style={{ width: `${averageProgress}%` }}
              />
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#0d9488] text-white flex items-center justify-center shrink-0">
            <TrendingUp className="h-5 w-5" />
          </div>
        </div>

        <div
          className="bg-white border border-slate-200 p-5 rounded-2xl shadow-2xs text-left flex items-start justify-between gap-3"
          id="metric-correct-q"
        >
          <div>
            <span className="text-xs font-medium text-slate-600 block">
              Respostas Certas
            </span>
            <div className="text-2xl sm:text-3xl font-display font-bold text-emerald-700 mt-1">
              {correctCount}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              De {totalSolved} exercícios
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>

        <div
          className="bg-white border border-slate-200 p-5 rounded-2xl shadow-2xs text-left flex items-start justify-between gap-3"
          id="metric-incorrect-q"
        >
          <div>
            <span className="text-xs font-medium text-slate-600 block">
              Taxa de Acerto
            </span>
            <div className="text-2xl sm:text-3xl font-display font-bold text-[#0a2540] mt-1">
              {successRate}%
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {incorrectCount === 0
                ? "Excelente desempenho"
                : `${incorrectCount} para rever`}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#0a2540] text-white flex items-center justify-center shrink-0">
            <Target className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* 2. Enrolled Courses Section */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs" id="resume-classes-card">
        <div className="bg-[#0a2540] text-white px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#0d9488] text-white flex items-center justify-center shrink-0">
              <Play className="h-4 w-4 fill-current" />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg text-white tracking-tight">
                Os Meus Cursos ({totalEnrolled})
              </h2>
            </div>
          </div>

          <button
            onClick={() => onNavigateToView("courses")}
            className="px-4 py-2 bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer self-start sm:self-auto"
          >
            Ver Catálogo Completo
          </button>
        </div>

        <div className="p-6">
          {enrolledCoursesData.length === 0 ? (
            <div
              className="bg-[#f8fafc] border border-slate-200 rounded-2xl p-8 text-center space-y-4"
              id="enrolled-empty-block"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#0a2540] text-white flex items-center justify-center mx-auto">
                <BookOpen className="h-6 w-6" />
              </div>
              <div className="space-y-1.5 max-w-md mx-auto">
                <h4 className="font-display font-bold text-[#0a2540] text-lg">
                  Comece o seu primeiro curso
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 font-sans leading-relaxed">
                  Ainda não está inscrito em nenhum curso. Explore o catálogo e escolha o tema que pretende estudar hoje.
                </p>
              </div>
              <div className="pt-1">
                <button
                  onClick={() => onNavigateToView("courses")}
                  className="bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-semibold py-3 px-6 rounded-xl transition-colors cursor-pointer"
                >
                  Escolher Primeiro Curso
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4" id="enrolled-progress-list">
              {enrolledCoursesData.map(({ progress, course }) => {
                const pct = progress.progress || 0;

                return (
                  <div
                    key={course.id}
                    className="bg-[#f8fafc] border border-slate-200 hover:border-slate-300 rounded-2xl p-4 sm:p-5 transition-all flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4"
                    id={`progress-row-${course.id}`}
                  >
                    <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
                      <div
                        onClick={() => onOpenStudyModal(course)}
                        className="w-28 h-20 rounded-xl overflow-hidden shrink-0 border border-slate-200 bg-[#0a2540] cursor-pointer"
                      >
                        <img
                          src={course.image}
                          alt={course.title}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="space-y-2 min-w-0 flex-1 text-left">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[11px] font-semibold text-white bg-[#0a2540] px-2.5 py-0.5 rounded-lg">
                            {course.category}
                          </span>
                          <span className="text-xs text-slate-600 font-medium">
                            {course.lessonsCount} aulas
                          </span>
                        </div>

                        <h4
                          onClick={() => onViewCourseDetails(course)}
                          className="font-display font-bold text-base text-[#0a2540] hover:text-[#0d9488] transition-colors truncate cursor-pointer"
                          title={course.title}
                        >
                          {course.title}
                        </h4>

                        <div className="space-y-1 max-w-md">
                          <div className="flex justify-between text-xs text-slate-600">
                            <span>Progresso</span>
                            <span className="font-bold text-[#0a2540]">{pct}%</span>
                          </div>
                          <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                            <div
                              className="bg-[#0d9488] h-full rounded-full"
                              style={{ width: `${Math.max(pct, 4)}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0 justify-end pt-3 md:pt-0 border-t md:border-t-0 border-slate-200">
                      <button
                        onClick={() => onViewCourseDetails(course)}
                        className="flex-1 md:flex-none py-2.5 px-4 bg-white border border-slate-200 hover:border-[#0a2540] text-[#0a2540] rounded-xl text-xs font-semibold transition-colors cursor-pointer text-center"
                      >
                        Detalhes
                      </button>
                      <button
                        onClick={() => onOpenStudyModal(course)}
                        className="flex-1 md:flex-none inline-flex items-center justify-center gap-1.5 py-2.5 px-5 bg-[#0d9488] hover:bg-[#0f766e] text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer text-center"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>Assistir Aulas</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* 3. Recommended Courses Section */}
      {(() => {
        const enrolledIds = new Set(enrolledProgresses.map((p) => p.courseId));
        const recommendedCourses = courses
          .filter((c) => !enrolledIds.has(c.id))
          .slice(0, 3);
        if (recommendedCourses.length === 0) return null;
        return (
          <div
            className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-2xs"
            id="recommended-courses-section"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3.5">
              <h2 className="font-display font-bold text-lg text-[#0a2540] tracking-tight">
                Sugestões de Cursos para Si
              </h2>
              <button
                onClick={() => onNavigateToView("courses")}
                className="text-xs text-[#0d9488] hover:underline font-semibold cursor-pointer self-start sm:self-auto"
              >
                Ver todos os cursos →
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {recommendedCourses.map((rc) => (
                <div
                  key={rc.id}
                  onClick={() => onViewCourseDetails(rc)}
                  className="bg-[#f8fafc] border border-slate-200 hover:border-slate-300 rounded-2xl p-4 flex flex-col justify-between gap-4 transition-all cursor-pointer"
                >
                  <div className="flex items-start gap-3.5">
                    <img
                      src={rc.image}
                      alt={rc.title}
                      className="w-20 h-16 rounded-xl object-cover shrink-0 border border-slate-200"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <span
                        className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-lg ${
                          rc.price === 0
                            ? "bg-emerald-600 text-white"
                            : "bg-[#0a2540] text-white"
                        }`}
                      >
                        {rc.price === 0
                          ? "Gratuito"
                          : `${rc.price.toLocaleString("pt-PT")} MT`}
                      </span>
                      <h4 className="font-display font-bold text-sm text-[#0a2540] line-clamp-2 leading-snug">
                        {rc.title}
                      </h4>
                    </div>
                  </div>
                  <div className="pt-2.5 border-t border-slate-200 flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-600">
                      {rc.lessonsCount} aulas
                    </span>
                    <span className="font-semibold text-[#0d9488]">
                      Ver curso →
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* 4. Saved / Favorite Courses Section */}
      <div
        className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-2xs"
        id="favorites-dashboard-box"
      >
        <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3.5">
          <Heart className="h-5 w-5 text-rose-500 fill-current" />
          <h2 className="font-display font-bold text-lg text-[#0a2540] tracking-tight">
            Cursos Guardados ({favoriteCourses.length})
          </h2>
        </div>

        {favoriteCourses.length === 0 ? (
          <div
            className="bg-[#f8fafc] border border-slate-200 rounded-xl p-6 text-center text-xs text-slate-600 space-y-1"
            id="favorites-empty"
          >
            <p className="font-bold text-[#0a2540]">
              Ainda não guardou nenhum curso.
            </p>
            <p className="text-slate-500">
              Clique no ícone de coração nos cartões de curso para guardar os seus favoritos aqui.
            </p>
          </div>
        ) : (
          <div className="space-y-3" id="favorites-vertical-list">
            {favoriteCourses.map((c) => (
              <div
                key={c.id}
                className="bg-[#f8fafc] border border-slate-200 hover:border-slate-300 p-4 rounded-2xl transition-colors flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                id={`fav-dash-item-${c.id}`}
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <img
                    src={c.image}
                    alt={c.title}
                    className="w-20 h-14 object-cover rounded-xl border border-slate-200 shrink-0"
                  />
                  <div className="min-w-0 text-left space-y-1">
                    <h4
                      onClick={() => onViewCourseDetails(c)}
                      className="font-display font-bold text-sm text-[#0a2540] hover:text-[#0d9488] truncate cursor-pointer"
                      title={c.title}
                    >
                      {c.title}
                    </h4>

                    <div className="text-xs text-slate-600 font-sans">
                      {c.instructorName} • {c.lessonsCount} aulas •{" "}
                      <strong className="text-[#0a2540]">
                        {c.price === 0 ? "Gratuito" : `${c.price.toLocaleString("pt-PT")} MT`}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200">
                  <button
                    onClick={() => onViewCourseDetails(c)}
                    className="py-2 px-3.5 bg-white border border-slate-200 hover:border-[#0a2540] text-[#0a2540] rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Ver Curso
                  </button>
                  <button
                    onClick={() => onOpenStudyModal(c)}
                    className="py-2 px-4 bg-[#0d9488] hover:bg-[#0f766e] text-white rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Estudar
                  </button>
                  {onToggleWishlist && (
                    <button
                      onClick={() => onToggleWishlist(c.id)}
                      className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-xl cursor-pointer"
                      title="Remover da lista"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
