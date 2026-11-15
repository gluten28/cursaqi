import React from "react";
import { Play, BookOpen, Award, CheckCircle2, Users } from "lucide-react";
import { Course, UserProfile } from "../types";

interface HomeWelcomeCardProps {
  currentUser: UserProfile | null;
  courses: Course[];
  onExploreCourses: () => void;
  onCourseClick: (course: Course) => void;
  onContinueStudy?: (course: Course) => void;
  onRegisterClick?: () => void;
  onLoginClick?: () => void;
  onNavigateToView?: (view: string) => void;
}

export default function HomeWelcomeCard({
  currentUser,
  courses,
  onExploreCourses,
  onContinueStudy,
  onRegisterClick,
  onLoginClick,
  onNavigateToView,
}: HomeWelcomeCardProps) {
  const enrolledProgress = currentUser?.enrolledCourseProgress || [];
  const totalEnrolled = enrolledProgress.length;

  const activeEnrolledItem =
    enrolledProgress.find((p) => p.progress < 100) || enrolledProgress[0];
  const activeCourse = activeEnrolledItem
    ? courses.find((c) => c.id === activeEnrolledItem.courseId)
    : undefined;

  const getTimeGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return "Bom dia";
    if (hour >= 12 && hour < 18) return "Boa tarde";
    return "Boa noite";
  };

  const firstName = currentUser?.fullName
    ? currentUser.fullName.trim().split(" ")[0]
    : "Estudante";

  return (
    <div
      className="w-full bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden text-left"
      id="home-welcome-single-card"
    >
      {/* Main Content Body */}
      <div className="p-6 sm:p-8 space-y-6">
        {currentUser ? (
          <div className="space-y-2.5">
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#0a2540] tracking-tight leading-tight">
              {getTimeGreeting()}, {firstName}!
            </h1>
            <p className="text-sm text-slate-600 font-sans leading-relaxed max-w-3xl">
              {totalEnrolled > 0
                ? "Continue a assistir às suas aulas em vídeo, pratique com os exercícios de cada módulo e acompanhe o seu progresso até emitir o seu certificado de participação na plataforma (documento livre de participação; não aplicável para concursos de vaga de emprego)."
                : "Escolha abaixo o seu primeiro curso para começar a assistir às aulas práticas com o Formador Aldo Valige e conquistar o seu certificado de participação na plataforma."}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <h1 className="font-display font-bold text-2xl sm:text-4xl text-[#0a2540] tracking-tight leading-tight">
              Aprenda Informática, Redes e Programação na Prática
            </h1>
            <p className="text-sm sm:text-base text-slate-600 font-sans leading-relaxed max-w-3xl">
              Aulas diretas ao ponto gravadas passo a passo pelo Formador Aldo Valige. Estude ao seu ritmo no computador ou no telemóvel, pratique com exercícios reais e acompanhe a sua evolução.
            </p>
          </div>
        )}

        {/* 4 Feature Cards with Uniform Borders & Solid Icons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-[#f8fafc] border border-slate-200 rounded-xl text-left flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#0a2540] text-white flex items-center justify-center shrink-0">
              <Play className="h-4.5 w-4.5 fill-current" />
            </div>
            <div>
              <span className="block text-sm font-bold text-[#0a2540]">
                Videoaulas Práticas
              </span>
              <span className="block text-xs text-slate-600 mt-1 leading-relaxed">
                Demonstrações passo a passo gravadas diretamente no ecrã.
              </span>
            </div>
          </div>

          <div className="p-4 bg-[#f8fafc] border border-slate-200 rounded-xl text-left flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#0d9488] text-white flex items-center justify-center shrink-0">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-sm font-bold text-[#0a2540]">
                Exercícios Interativos
              </span>
              <span className="block text-xs text-slate-600 mt-1 leading-relaxed">
                Perguntas práticas em cada curso para consolidar a matéria.
              </span>
            </div>
          </div>

          <div className="p-4 bg-[#f8fafc] border border-slate-200 rounded-xl text-left flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#0a2540] text-white flex items-center justify-center shrink-0">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-sm font-bold text-[#0a2540]">
                Certificado de Participação
              </span>
              <span className="block text-xs text-slate-600 mt-1 leading-relaxed">
                Emissão digital imediata e envio físico após o exame final.
              </span>
            </div>
          </div>

          <div className="p-4 bg-[#f8fafc] border border-slate-200 rounded-xl text-left flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#0d9488] text-white flex items-center justify-center shrink-0">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-sm font-bold text-[#0a2540]">
                Apoio do Formador
              </span>
              <span className="block text-xs text-slate-600 mt-1 leading-relaxed">
                Tire dúvidas na comunidade ou pelo suporte direto.
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Action Bar */}
        <div className="pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {currentUser ? (
            <>
              <div className="flex flex-wrap items-center gap-2.5">
                {activeCourse && activeEnrolledItem && (
                  <span className="text-xs font-medium text-slate-700 bg-slate-100 px-3.5 py-2 rounded-xl border border-slate-200">
                    Em estudo: <strong className="text-[#0a2540]">{activeCourse.title}</strong> ({activeEnrolledItem.progress}%)
                  </span>
                )}
                {onNavigateToView && (
                  <button
                    onClick={() => onNavigateToView("certificates")}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#0a2540] bg-slate-100 hover:bg-slate-200 px-3.5 py-2 rounded-xl border border-slate-200 transition-colors cursor-pointer"
                  >
                    <Award className="h-4 w-4 text-[#0d9488]" />
                    <span>Meus Certificados</span>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                {activeCourse && onContinueStudy && (
                  <button
                    onClick={() => onContinueStudy(activeCourse)}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Continuar Aula</span>
                  </button>
                )}
                <button
                  onClick={onExploreCourses}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#0a2540] hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>Ver Cursos</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="text-xs sm:text-sm text-slate-700 font-sans">
                Crie a sua conta gratuita para assistir às aulas e guardar o seu progresso.
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
                {onRegisterClick && (
                  <button
                    onClick={onRegisterClick}
                    className="px-6 py-3 bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer text-center"
                  >
                    Criar Conta Gratuita
                  </button>
                )}

                {onLoginClick && (
                  <button
                    onClick={onLoginClick}
                    className="px-6 py-3 bg-[#0a2540] hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer text-center"
                  >
                    Entrar na Conta
                  </button>
                )}

                <button
                  onClick={onExploreCourses}
                  className="px-5 py-3 bg-white hover:bg-slate-100 border border-slate-200 text-[#0a2540] text-xs font-semibold rounded-xl transition-colors cursor-pointer text-center"
                >
                  Explorar Cursos
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
