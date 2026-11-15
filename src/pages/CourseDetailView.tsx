import React, { useState } from "react";
import {
  ArrowLeft,
  Copy,
  Check,
  Share2,
  Play,
  User,
  Clock,
  FileText,
  Download,
  Lock,
  Award,
} from "lucide-react";
import { Course, CourseVideo, UserProfile, DidacticMaterial, PaymentTicket } from "../types";
import { copyToClipboard, getFullShareUrl } from "../utils/shareUtils";

interface CourseDetailViewProps {
  course: Course;
  videos: CourseVideo[];
  currentUser: UserProfile | null;
  onEnroll: (courseId: string) => void;
  onGoBack: () => void;
  isEnrolled: boolean;
  onOpenStudyModal: (videoId?: string) => void;
  onLoginTrigger: () => void;
  onTriggerNotification?: (type: string, title?: string, message?: string) => void;
  materials: DidacticMaterial[];
  paymentTickets?: PaymentTicket[];
  onBuy?: (course: Course) => void;
  onShare?: (course: Course) => void;
}

export default function CourseDetailView({
  course,
  videos,
  currentUser,
  onEnroll,
  onGoBack,
  isEnrolled,
  onOpenStudyModal,
  onLoginTrigger,
  materials,
  paymentTickets = [],
  onBuy,
  onShare,
}: CourseDetailViewProps) {
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyLink = async () => {
    const url = getFullShareUrl(course.id);
    const success = await copyToClipboard(url);
    if (success) {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const courseVideos = videos.filter((v) => v.courseId === course.id);
  const isPaidCourse = course.price > 0;
  const isMaterialsRestricted = isPaidCourse && !isEnrolled;

  return (
    <div
      className="w-full bg-[#f8fafc] font-sans min-h-screen py-8 px-4 sm:px-6 text-left"
      id="course-details-page"
    >
      <div className="w-full max-w-6xl mx-auto space-y-6" id="course-details-wrapper">
        {/* Top Action Bar */}
        <div
          className="flex flex-wrap items-center justify-between gap-3"
          id="course-details-nav-row"
        >
          <button
            onClick={onGoBack}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#0a2540] hover:bg-[#0a2540] hover:text-white bg-white px-4 py-2.5 rounded-xl border border-slate-200 cursor-pointer transition-colors"
            id="course-details-back-btn"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Voltar aos Cursos</span>
          </button>

          <div className="flex items-center gap-2" id="course-share-actions-top">
            <button
              type="button"
              onClick={handleCopyLink}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
                copiedLink
                  ? "bg-emerald-600 border-emerald-600 text-white"
                  : "bg-white border-slate-200 text-[#0a2540] hover:border-[#0a2540]"
              }`}
            >
              {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedLink ? "Link Copiado" : "Copiar Link"}</span>
            </button>

            {onShare && (
              <button
                type="button"
                onClick={() => onShare(course)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-xl bg-[#0a2540] hover:bg-[#0d9488] text-white transition-colors cursor-pointer"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>Partilhar</span>
              </button>
            )}
          </div>
        </div>

        {/* Hero Course Card */}
        <div
          className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col md:flex-row items-stretch shadow-2xs"
          id="course-jumbotron-wrapper"
        >
          <div className="w-full md:w-2/5 aspect-video md:aspect-auto bg-[#0a2540] relative border-b md:border-b-0 md:border-r border-slate-200">
            <img
              src={course.image}
              alt={course.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div
            className="p-6 md:p-8 md:w-3/5 flex flex-col justify-between"
            id="course-jumbo-content"
          >
            <div className="space-y-3">
              <span className="text-xs bg-[#0d9488] text-white px-3 py-1 rounded-lg font-semibold inline-block">
                {course.category}
              </span>

              <h1 className="font-display font-bold text-2xl md:text-3xl text-[#0a2540] tracking-tight leading-tight">
                {course.title}
              </h1>

              <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-700 font-sans">
                <div className="inline-flex items-center gap-2 bg-[#f8fafc] border border-slate-200 px-3.5 py-2 rounded-xl">
                  <User className="h-4 w-4 text-[#0d9488]" />
                  <span>Formador: <strong className="text-[#0a2540]">{course.instructorName}</strong></span>
                </div>
                <div className="inline-flex items-center gap-2 bg-[#f8fafc] border border-slate-200 px-3.5 py-2 rounded-xl">
                  <Clock className="h-4 w-4 text-[#0d9488]" />
                  <span><strong className="text-[#0a2540]">{course.lessonsCount} aulas</strong> ({course.lessonsCount * 15} min)</span>
                </div>
              </div>
            </div>

            {/* Enrollment Action Region */}
            <div
              className="pt-6 mt-6 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4"
              id="course-cta-region"
            >
              <div>
                <span
                  className={`text-xl font-display font-bold leading-none ${
                    isPaidCourse ? "text-[#0a2540]" : "text-emerald-700"
                  }`}
                >
                  {isPaidCourse
                    ? `${course.price.toLocaleString("pt-PT")} MT`
                    : "Curso Gratuito"}
                </span>
              </div>

              {currentUser ? (
                isEnrolled ? (
                  <button
                    onClick={() => onOpenStudyModal()}
                    className="inline-flex items-center justify-center gap-2 bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-semibold px-6 py-3.5 rounded-xl transition-colors cursor-pointer text-center"
                    id="course-resume-learning"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>Entrar na Sala de Aula</span>
                  </button>
                ) : isPaidCourse ? (
                  (() => {
                    const ticket = paymentTickets.find((t) => t.courseId === course.id);
                    if (
                      ticket &&
                      (ticket.status === "PENDING" || ticket.status === "UNDER_REVIEW")
                    ) {
                      return (
                        <button
                          disabled
                          className="bg-amber-100 border border-amber-300 text-amber-950 text-xs font-semibold px-6 py-3.5 rounded-xl cursor-not-allowed text-center"
                          id="course-payment-pending"
                        >
                          Comprovativo em Verificação
                        </button>
                      );
                    }
                    if (ticket && ticket.status === "REJECTED") {
                      return (
                        <button
                          onClick={() => onBuy?.(course)}
                          className="bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold px-6 py-3.5 rounded-xl transition-colors cursor-pointer text-center"
                          id="course-buy-retry"
                        >
                          Enviar Novo Comprovativo
                        </button>
                      );
                    }
                    return (
                      <button
                        onClick={() => onBuy?.(course)}
                        className="bg-[#0a2540] hover:bg-[#0d9488] text-white text-xs font-semibold px-6 py-3.5 rounded-xl transition-colors cursor-pointer text-center"
                        id="course-buy-now"
                      >
                        Inscrever-se Neste Curso
                      </button>
                    );
                  })()
                ) : (
                  <button
                    onClick={() => {
                      onEnroll(course.id);
                      onOpenStudyModal();
                    }}
                    className="inline-flex items-center justify-center gap-2 bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-semibold px-6 py-3.5 rounded-xl transition-colors cursor-pointer text-center"
                    id="course-enroll-free"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>Começar Curso Gratuitamente</span>
                  </button>
                )
              ) : (
                <button
                  onClick={onLoginTrigger}
                  className="bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-semibold px-6 py-3.5 rounded-xl transition-colors cursor-pointer text-center"
                  id="course-login-to-enroll"
                >
                  Entrar para Assistir às Aulas
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Content Columns */}
        <div
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          id="course-split-bottom"
        >
          {/* Left Column (7 cols): Description & Lessons */}
          <div className="lg:col-span-7 space-y-6" id="course-curriculum-block">
            <div className="bg-white border border-slate-200 p-6 md:p-8 rounded-2xl shadow-2xs space-y-4">
              <h3 className="font-display font-bold text-[#0a2540] text-lg border-b border-slate-100 pb-3">
                Sobre este Curso
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed font-sans whitespace-pre-line">
                {course.description ||
                  "Este curso oferece ferramentas práticas, explicações diretas e exercícios passo a passo para dominar a informática e a tecnologia com o Formador Aldo Valige."}
              </p>

              {course.skillsCovered && course.skillsCovered.length > 0 && (
                <div className="pt-2" id="skills-pills-panel">
                  <span className="text-xs font-semibold text-[#0a2540] block mb-2.5">
                    O que vai aprender:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {course.skillsCovered.map((skill, index) => (
                      <span
                        key={index}
                        className="px-3 py-1.5 bg-[#f8fafc] border border-slate-200 text-[#0a2540] rounded-xl text-xs font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Lessons List */}
            <div className="bg-white border border-slate-200 p-6 md:p-8 rounded-2xl shadow-2xs space-y-4">
              <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                <h3 className="font-display font-bold text-[#0a2540] text-lg">
                  Conteúdo das Aulas ({courseVideos.length})
                </h3>
              </div>

              {courseVideos.length === 0 ? (
                <div className="p-6 bg-[#f8fafc] border border-slate-200 rounded-xl text-center text-xs text-slate-600">
                  As aulas em vídeo deste curso serão adicionadas em breve.
                </div>
              ) : (
                <div className="space-y-2.5" id="curriculum-interactive-list">
                  {courseVideos.map((vid, index) => (
                    <button
                      key={vid.id}
                      onClick={() => {
                        if (isEnrolled) {
                          onOpenStudyModal(vid.id);
                        } else if (currentUser) {
                          if (!isPaidCourse) {
                            onEnroll(course.id);
                            onOpenStudyModal(vid.id);
                          } else if (onBuy) {
                            onBuy(course);
                          }
                        } else {
                          onLoginTrigger();
                        }
                      }}
                      className="w-full text-left p-3.5 flex items-center justify-between text-xs gap-4 font-sans bg-[#f8fafc] hover:bg-teal-50/60 border border-slate-200 hover:border-[#0d9488] transition-colors rounded-xl cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-[#0a2540] text-white flex items-center justify-center shrink-0">
                          <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                        </div>
                        <span className="font-semibold text-[#0a2540] truncate">
                          {index + 1}. {vid.title}
                        </span>
                      </div>
                      <span className="text-xs text-slate-500 font-medium shrink-0">
                        {vid.duration} min
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column (5 cols): Didactic Materials & Certificate Notice */}
          <div className="lg:col-span-5 space-y-6" id="course-materials-block">
            <div
              className="bg-white border border-slate-200 p-6 rounded-2xl shadow-2xs space-y-4"
              id="didactic-section-holder"
            >
              <div className="border-b border-slate-100 pb-3">
                <h3 className="font-display font-bold text-base text-[#0a2540]">
                  Materiais em PDF
                </h3>
                <p className="text-xs text-slate-600 font-sans mt-0.5">
                  Manuais de apoio e fichas de estudo
                </p>
              </div>

              {isMaterialsRestricted ? (
                <div
                  className="bg-[#f8fafc] border border-slate-200 p-6 rounded-xl text-left space-y-3"
                  id="materials-locked-banner"
                >
                  <div className="flex items-center gap-2 text-[#0a2540] font-bold text-xs">
                    <Lock className="h-4 w-4 text-[#0d9488]" />
                    <span>Disponível para alunos inscritos</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed font-sans">
                    Inscreva-se neste curso para baixar todas as apostilas em PDF e materiais de apoio.
                  </p>
                  {currentUser && onBuy && (
                    <button
                      onClick={() => onBuy(course)}
                      className="w-full py-2.5 px-4 bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-semibold rounded-xl cursor-pointer transition-colors"
                      id="locked-materials-buy-btn"
                    >
                      Inscrever-se Agora
                    </button>
                  )}
                  {!currentUser && (
                    <button
                      onClick={onLoginTrigger}
                      className="w-full py-2.5 px-4 bg-[#0a2540] hover:bg-slate-800 text-white text-xs font-semibold rounded-xl cursor-pointer transition-colors"
                      id="locked-login-trigger-btn"
                    >
                      Entrar na Conta
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5" id="materials-unlocked-list">
                  {materials.length === 0 ? (
                    <div className="p-4 bg-[#f8fafc] border border-slate-200 rounded-xl text-center text-xs text-slate-600">
                      Não existem materiais em PDF adicionais para este curso.
                    </div>
                  ) : (
                    materials.map((material) => (
                      <div
                        key={material.id}
                        className="border border-slate-200 bg-[#f8fafc] p-3.5 rounded-xl flex items-center justify-between text-left gap-3"
                        id={`material-asset-${material.id}`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-lg bg-[#0a2540] text-white flex items-center justify-center shrink-0">
                            <FileText className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="font-sans font-semibold text-xs text-[#0a2540] truncate">
                              {material.name}
                            </h4>
                            <span className="text-[11px] text-slate-500 block">
                              {material.type} • {material.size}
                            </span>
                          </div>
                        </div>

                        <a
                          href={material.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 py-2 px-3.5 bg-[#0a2540] hover:bg-[#0d9488] text-white rounded-xl cursor-pointer transition-colors text-xs font-semibold shrink-0"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Baixar</span>
                        </a>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Certificate Panel */}
            <div
              className="bg-[#0a2540] text-white border border-slate-800 p-6 rounded-2xl text-xs space-y-3 shadow-2xs"
              id="physical-certificate-promo-panel"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#0d9488] text-white flex items-center justify-center shrink-0">
                  <Award className="h-5 w-5" />
                </div>
                <h4 className="font-display font-bold text-white text-base">
                  Certificado de Participação
                </h4>
              </div>
              <p className="font-sans leading-relaxed text-xs text-slate-200">
                Ao concluir as aulas e alcançar nota igual ou superior a 80% no exame final, recebe o seu{" "}
                <strong>certificado de participação na plataforma</strong> assinado pelo Formador Aldo Valige (documento livre de participação na plataforma; não pode ser usado como anexo em concursos de vaga de emprego).
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
