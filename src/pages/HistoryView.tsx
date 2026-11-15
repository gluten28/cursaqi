import React from "react";
import { Play, CheckCircle2, AlertCircle, BookOpen, Calendar, Award } from "lucide-react";
import { UserProfile } from "../types";

interface HistoryViewProps {
  user: UserProfile;
}

export default function HistoryView({ user }: HistoryViewProps) {
  const quizAnswers = user.quizAnswersTrack ? Object.values(user.quizAnswersTrack) : [];
  const watchedVideos = user.watchedVideos ? Object.values(user.watchedVideos) : [];

  const sortedQuizzes = [...quizAnswers].reverse();
  const sortedVideos = [...watchedVideos].reverse();

  return (
    <div className="w-full bg-[#f1f5f9] font-sans min-h-screen py-8 px-4 sm:px-6 lg:px-8" id="history-view">
      <div className="w-full max-w-6xl mx-auto space-y-6" id="history-wrapper">
        {/* Header Card */}
        <div
          className="bg-white border border-slate-200 p-6 sm:p-8 rounded-2xl text-left shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6"
          id="history-header-card"
        >
          <div className="space-y-1.5">
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#0a2540] tracking-tight">
              Histórico de Estudo
            </h1>
            <p className="text-sm text-slate-600 font-sans leading-relaxed max-w-2xl">
              Acompanhe de forma detalhada o seu percurso de aprendizagem, incluindo todas as videoaulas assistidas e as questões respondidas.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#0a2540] text-white flex items-center justify-center shrink-0">
                <Play className="w-4 h-4 fill-current" />
              </div>
              <div>
                <span className="text-xs font-medium text-slate-500 block">Aulas vistas</span>
                <span className="text-lg font-extrabold text-[#0a2540]">{watchedVideos.length}</span>
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#0d9488] text-white flex items-center justify-center shrink-0">
                <Award className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-medium text-slate-500 block">Respostas</span>
                <span className="text-lg font-extrabold text-[#0a2540]">{quizAnswers.length}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Two-Column Split: Watched Videos & Solved Quizzes */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" id="history-grid-split">
          {/* Section 1: Watched Videos */}
          <div
            className="lg:col-span-5 bg-white border border-slate-200 p-6 rounded-2xl text-left shadow-sm space-y-5"
            id="watched-videos-timeline"
          >
            <div className="border-b border-slate-200 pb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#0a2540] text-white flex items-center justify-center">
                  <Play className="w-3.5 h-3.5 fill-current" />
                </div>
                <h2 className="font-display font-bold text-base text-[#0a2540]">
                  Vídeos Assistidos
                </h2>
              </div>
              <span className="text-xs bg-slate-100 px-3 py-1 rounded-full font-bold text-[#0a2540]">
                {watchedVideos.length} aulas
              </span>
            </div>

            {sortedVideos.length === 0 ? (
              <div
                className="p-8 text-center bg-slate-50 rounded-xl border border-slate-200 space-y-2.5"
                id="videos-empty"
              >
                <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 text-[#0a2540] flex items-center justify-center mx-auto">
                  <Play className="h-5 w-5 fill-current" />
                </div>
                <h3 className="font-bold text-[#0a2540] text-sm">Nenhum vídeo reproduzido</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Aceda às aulas dos seus cursos para iniciar os vídeos e acompanhar o seu progresso aqui.
                </p>
              </div>
            ) : (
              <div className="space-y-3" id="videos-timeline-track">
                {sortedVideos.map((vid, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3.5 text-left"
                    id={`timeline-vid-item-${idx}`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-[#0d9488] text-white flex items-center justify-center shrink-0 mt-0.5">
                      <Play className="w-3.5 h-3.5 fill-current" />
                    </div>
                    <div className="space-y-1 min-w-0 flex-1">
                      <span className="text-xs font-bold text-[#0d9488] block truncate">
                        {vid.courseTitle}
                      </span>
                      <h4 className="font-sans font-bold text-sm text-[#0a2540] leading-snug">
                        {vid.videoTitle}
                      </h4>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 pt-0.5">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        <span>Assistido em {vid.date}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section 2: Quizzes Solved Log */}
          <div
            className="lg:col-span-7 bg-white border border-slate-200 p-6 rounded-2xl text-left shadow-sm space-y-5"
            id="quizzes-solved-log"
          >
            <div className="border-b border-slate-200 pb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#0d9488] text-white flex items-center justify-center">
                  <BookOpen className="w-4 h-4" />
                </div>
                <h2 className="font-display font-bold text-base text-[#0a2540]">
                  Histórico de Questionários
                </h2>
              </div>
              <span className="text-xs bg-slate-100 px-3 py-1 rounded-full font-bold text-[#0a2540]">
                {quizAnswers.length} questões
              </span>
            </div>

            {sortedQuizzes.length === 0 ? (
              <div
                className="p-8 text-center bg-slate-50 rounded-xl border border-slate-200 space-y-2.5"
                id="quiz-empty-box"
              >
                <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 text-[#0a2540] flex items-center justify-center mx-auto">
                  <BookOpen className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-[#0a2540] text-sm">Nenhum questionário respondido</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Responda às questões disponíveis em cada curso para consolidar o conteúdo estudado.
                </p>
              </div>
            ) : (
              <div className="space-y-3.5" id="quizzes-timeline-list">
                {sortedQuizzes.map((ans, idx) => (
                  <div
                    key={idx}
                    className="border border-slate-200 bg-slate-50/70 p-4 rounded-xl hover:border-slate-300 transition-colors flex flex-col sm:flex-row items-start justify-between gap-4"
                    id={`quiz-log-item-${idx}`}
                  >
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold bg-white border border-slate-200 text-[#0a2540] px-2.5 py-0.5 rounded-lg">
                          {ans.courseTitle}
                        </span>
                        <span className="text-xs text-slate-500">{ans.date}</span>
                      </div>

                      <h4 className="font-sans font-bold text-sm text-[#0a2540] leading-snug pt-0.5">
                        {ans.questionText}
                      </h4>

                      <p className="text-xs text-slate-600 font-sans">
                        Resposta escolhida:{" "}
                        <strong className="text-slate-900 font-semibold">
                          "{ans.selectedOption}"
                        </strong>
                      </p>
                    </div>

                    <div className="shrink-0 self-end sm:self-auto" id={`quiz-status-badge-${idx}`}>
                      {ans.isCorrect ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1.5 rounded-xl">
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                          <span>Correta</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-rose-50 text-rose-800 border border-rose-200 px-3 py-1.5 rounded-xl">
                          <AlertCircle className="h-4 w-4 text-rose-600" />
                          <span>Incorreta</span>
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
