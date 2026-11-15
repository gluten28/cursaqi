import React, { useState } from "react";
import {
  ArrowLeft,
  Play,
  CheckCircle2,
  Award,
  Heart,
  ChevronLeft,
  ChevronRight,
  Clock,
  BookOpen,
  AlertCircle,
  ShieldAlert,
  User,
} from "lucide-react";
import { Course, UserProfile, CourseVideo, Quiz, PaymentTicket } from "../types";
import { getFinalExamQuestions, shuffleExamQuestions } from "../utils/examUtils";
import { dbSaveExamAttempt } from "../supabase";
import VideoPlayer from "../components/VideoPlayer";

interface CourseModalProps {
  course: Course;
  onClose: () => void;
  isWishlisted: boolean;
  onToggleWishlist: (courseId: string) => void;
  currentUser: UserProfile | null;
  onTriggerAuth: () => void;
  onEnrollCourse: (courseId: string) => void;
  quizzes: Quiz[];
  courseVideos: CourseVideo[];
  onSaveQuizResult: (
    courseId: string,
    quizId: string,
    isCorrect: boolean,
    selectedOptionText?: string,
    questionText?: string
  ) => void;
  onSaveExamResult: (
    courseId: string,
    score: number,
    date: string,
    certificateId: string
  ) => void;
  onViewCertificate: (
    course: Course,
    score: number,
    date: string,
    certificateId: string
  ) => void;
  onWatchVideo?: (courseId: string, videoId: string) => void;
  initialVideoId?: string | null;
  paymentTickets?: PaymentTicket[];
}

export default function CourseModal({
  course,
  onClose,
  isWishlisted,
  onToggleWishlist,
  currentUser,
  onTriggerAuth,
  onEnrollCourse,
  quizzes,
  courseVideos,
  onSaveQuizResult,
  onSaveExamResult,
  onViewCertificate,
  onWatchVideo,
  initialVideoId,
  paymentTickets = [],
}: CourseModalProps) {
  const enrollmentProgress = currentUser?.enrolledCourseProgress?.find(
    (prog) => prog.courseId === course.id
  );
  const hasApprovedTicket = paymentTickets.some(
    (t) =>
      t.courseId === course.id &&
      t.userId === currentUser?.id &&
      t.status === "APPROVED"
  );
  const isEnrolled =
    !!enrollmentProgress || hasApprovedTicket || currentUser?.planType === "pago";

  const associatedVideos = courseVideos.filter((v) => v.courseId === course.id);
  const associatedQuizzes = quizzes.filter(
    (q) => q.courseId === course.id && q.type !== "exam"
  );
  const examQuestionsAvailable = quizzes.filter(
    (q) => q.courseId === course.id && q.type === "exam"
  );

  const [activeVideo, setActiveVideo] = useState<CourseVideo | null>(() => {
    if (initialVideoId) {
      const found = associatedVideos.find((v) => v.id === initialVideoId);
      if (found) return found;
    }
    return associatedVideos[0] || null;
  });

  const activeVideoIndex = activeVideo
    ? associatedVideos.findIndex((v) => v.id === activeVideo.id)
    : -1;
  const hasPrevVideo = activeVideoIndex > 0;
  const hasNextVideo =
    activeVideoIndex >= 0 && activeVideoIndex < associatedVideos.length - 1;

  React.useEffect(() => {
    if (activeVideo && onWatchVideo && isEnrolled) {
      onWatchVideo(course.id, activeVideo.id);
    }
  }, [activeVideo?.id, isEnrolled]);

  React.useEffect(() => {
    if (initialVideoId) {
      const found = associatedVideos.find((v) => v.id === initialVideoId);
      if (found) {
        setActiveVideo(found);
      }
    }
  }, [initialVideoId, course.id]);

  const [selectedAnswers, setSelectedAnswers] = useState<{ [quizId: string]: number }>({});
  const [evaluatedQuizzes, setEvaluatedQuizzes] = useState<{
    [quizId: string]: { evaluated: boolean; correct: boolean };
  }>(() => {
    const initial: { [quizId: string]: { evaluated: boolean; correct: boolean } } = {};
    const track = currentUser?.quizAnswersTrack || {};
    Object.keys(track).forEach((qId) => {
      initial[qId] = { evaluated: true, correct: track[qId].isCorrect };
    });
    (enrollmentProgress?.completedQuizzes || []).forEach((qId) => {
      initial[qId] = { evaluated: true, correct: true };
    });
    return initial;
  });

  const [isExamActive, setIsExamActive] = useState(false);
  const [activeExamQuestions, setActiveExamQuestions] = useState<Quiz[]>([]);
  const [examAnswers, setExamAnswers] = useState<{ [qIndex: number]: number }>({});
  const [examFeedbackError, setExamFeedbackError] = useState("");

  const handleStartExam = () => {
    const rawQuestions = getFinalExamQuestions(course.id, quizzes);
    if (rawQuestions.length === 0) return;
    const shuffled = shuffleExamQuestions(rawQuestions);
    setActiveExamQuestions(shuffled);
    setExamAnswers({});
    setExamFeedbackError("");
    setIsExamActive(true);
  };

  const handleOptionSelect = (quizId: string, optionIndex: number) => {
    if (evaluatedQuizzes[quizId]?.evaluated) return;
    setSelectedAnswers((prev) => ({ ...prev, [quizId]: optionIndex }));
  };

  const handleEvaluateAnswer = (q: Quiz) => {
    const selected = selectedAnswers[q.id];
    if (selected === undefined) return;

    const isCorrect = selected === q.correctIndex;
    const selectedText =
      q.options && q.options[selected] ? q.options[selected] : `Opção ${selected + 1}`;

    setEvaluatedQuizzes((prev) => ({
      ...prev,
      [q.id]: { evaluated: true, correct: isCorrect },
    }));

    onSaveQuizResult(course.id, q.id, isCorrect, selectedText, q.question);
  };

  const handleSubmitFinalExam = () => {
    const questionsToEvaluate =
      activeExamQuestions.length > 0
        ? activeExamQuestions
        : getFinalExamQuestions(course.id, quizzes);

    if (questionsToEvaluate.length === 0) return;

    if (Object.keys(examAnswers).length < questionsToEvaluate.length) {
      setExamFeedbackError(
        `Responda a todas as ${questionsToEvaluate.length} questões antes de submeter o exame.`
      );
      return;
    }

    setExamFeedbackError("");

    let correctCount = 0;
    questionsToEvaluate.forEach((q, idx) => {
      const isCorrect = examAnswers[idx] === q.correctIndex;
      if (isCorrect) {
        correctCount++;
      }
      const selectedIdx = examAnswers[idx];
      const selectedText =
        q.options && q.options[selectedIdx]
          ? q.options[selectedIdx]
          : selectedIdx !== undefined
          ? `Opção ${selectedIdx + 1}`
          : "Sem resposta";
      onSaveQuizResult(
        course.id,
        q.id || `exam-${course.id}-${idx}`,
        isCorrect,
        selectedText,
        q.question
      );
    });

    const finalPercentage = Math.round(
      (correctCount / questionsToEvaluate.length) * 100
    );
    const passed = finalPercentage >= 80;
    const currentDate = new Date().toLocaleDateString("pt-PT");
    const randomHex = Math.random().toString(36).substring(2, 8).toUpperCase();
    const uniqueHash = `UP-CRT-${randomHex}-${course.id.toUpperCase()}`;

    onSaveExamResult(course.id, finalPercentage, currentDate, uniqueHash);

    if (currentUser) {
      dbSaveExamAttempt({
        id: crypto.randomUUID(),
        userId: currentUser.id,
        courseId: course.id,
        score: finalPercentage,
        passed,
        certificateId: passed ? uniqueHash : undefined,
        attemptedAt: new Date().toISOString(),
      }).catch((err) => console.warn("Failed to persist exam attempt to DB:", err));
    }

    setIsExamActive(false);
  };

  const progressPercentage = enrollmentProgress?.progress || 0;

  return (
    <div
      className="w-full min-h-screen bg-[#f1f5f9] font-sans pb-16 text-left text-slate-900"
      id="course-detail-page"
    >
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Top Navigation Bar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 text-xs font-bold text-[#0a2540] hover:bg-[#0a2540] hover:text-white transition-colors bg-white border border-slate-200 py-2.5 px-4 rounded-xl cursor-pointer shadow-2xs"
            id="back-to-courses-btn"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao curso</span>
          </button>

          <span className="text-xs font-bold bg-[#0a2540] text-white px-3.5 py-1.5 rounded-xl">
            {course.category || course.tag}
          </span>
        </div>

        {/* Main Classroom Container */}
        <div
          className="bg-white border border-slate-200 w-full rounded-2xl shadow-sm flex flex-col overflow-hidden text-left"
          id="course-modal-box"
        >
          {/* Solid Header */}
          <div
            className="bg-[#0a2540] text-white px-6 py-6 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4"
            id="modal-header-toolbar"
          >
            <div className="space-y-1.5 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2.5" id="modal-sub-tag">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#0d9488] text-white px-3 py-1 rounded-lg">
                  <Play className="w-3 h-3 fill-current" />
                  Sala de Aula
                </span>
                <span className="text-xs text-slate-300 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#2dd4bf]" />
                  Formador: <strong className="text-white">{course.instructorName}</strong>
                </span>
              </div>
              <h1 className="font-display text-xl sm:text-2xl md:text-3xl font-bold text-white tracking-tight">
                {course.title}
              </h1>
            </div>

            {isEnrolled && (
              <div className="bg-[#071a2e] border border-slate-800 px-4 py-3 rounded-xl shrink-0 flex items-center gap-3 self-start md:self-center">
                <div className="text-left">
                  <span className="text-xs text-[#2dd4bf] font-semibold block">
                    Progresso concluído
                  </span>
                  <div className="flex items-center gap-2.5 mt-1">
                    <div className="w-28 h-2.5 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="bg-[#0d9488] h-full rounded-full"
                        style={{ width: `${progressPercentage}%` }}
                      />
                    </div>
                    <span className="font-bold text-white text-sm">
                      {progressPercentage}%
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Body Content */}
          <div className="p-4 sm:p-6 lg:p-8 space-y-8" id="modal-scrollable-body">
            {isEnrolled ? (
              <div className="space-y-8" id="enrolled-workspace">
                {/* Video Player + Lesson Index Split */}
                <div
                  className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
                  id="active-study-split"
                >
                  {associatedVideos.length > 0 ? (
                    <div className="lg:col-span-8 space-y-4 text-left">
                      <div className="aspect-video w-full bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden relative shadow-sm">
                        {activeVideo ? (
                          <VideoPlayer
                            videoUrl={activeVideo.videoUrl}
                            title={activeVideo.title}
                          />
                        ) : (
                          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-slate-200">
                            <span className="text-sm font-bold">
                              Selecione uma aula na lista lateral para iniciar.
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Active Lesson Info + Previous/Next Controls */}
                      {activeVideo && (
                        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-2.5">
                              <span className="text-xs font-bold bg-[#0a2540] text-white px-2.5 py-0.5 rounded-lg">
                                Aula {activeVideoIndex + 1} de {associatedVideos.length}
                              </span>
                              <span className="text-xs font-medium text-slate-600 inline-flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5 text-slate-400" />
                                {activeVideo.duration} min
                              </span>
                            </div>
                            <h2 className="font-display font-bold text-base sm:text-lg text-[#0a2540] truncate">
                              {activeVideo.title}
                            </h2>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              disabled={!hasPrevVideo}
                              onClick={() =>
                                hasPrevVideo &&
                                setActiveVideo(associatedVideos[activeVideoIndex - 1])
                              }
                              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer border ${
                                hasPrevVideo
                                  ? "bg-white border-slate-200 text-[#0a2540] hover:bg-[#0a2540] hover:text-white"
                                  : "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed"
                              }`}
                            >
                              <ChevronLeft className="w-4 h-4" />
                              <span>Anterior</span>
                            </button>

                            <button
                              type="button"
                              disabled={!hasNextVideo}
                              onClick={() =>
                                hasNextVideo &&
                                setActiveVideo(associatedVideos[activeVideoIndex + 1])
                              }
                              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                                hasNextVideo
                                  ? "bg-[#0d9488] hover:bg-[#0f766e] text-white"
                                  : "bg-slate-200 text-slate-400 cursor-not-allowed"
                              }`}
                            >
                              <span>Próxima</span>
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-2xl p-10 text-center space-y-2">
                      <h4 className="font-display font-bold text-[#0a2540] text-base">
                        Aulas em Vídeo em Atualização
                      </h4>
                      <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
                        O formador está a publicar os vídeos deste curso. Novas lições estarão disponíveis brevemente.
                      </p>
                    </div>
                  )}

                  {/* Right: Lesson Playlist */}
                  <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col">
                    <div className="p-4 bg-[#0a2540] text-white flex items-center justify-between border-b border-slate-800">
                      <div>
                        <h3 className="font-display font-bold text-sm text-white">
                          Lista de Aulas
                        </h3>
                        <p className="text-xs text-slate-300">
                          Escolha uma aula para reproduzir
                        </p>
                      </div>
                      <span className="text-xs font-bold bg-[#0d9488] text-white px-2.5 py-1 rounded-lg">
                        {associatedVideos.length}
                      </span>
                    </div>

                    <div className="divide-y divide-slate-100 max-h-[380px] overflow-y-auto">
                      {associatedVideos.map((video, idx) => {
                        const isPlayingThis = activeVideo?.id === video.id;
                        const isWatched = Boolean(currentUser?.watchedVideos?.[video.id]);
                        return (
                          <button
                            key={video.id}
                            onClick={() => setActiveVideo(video)}
                            className={`w-full p-3.5 flex items-start gap-3 text-left transition-colors cursor-pointer ${
                              isPlayingThis ? "bg-teal-50/80" : "bg-white hover:bg-slate-50"
                            }`}
                          >
                            <div
                              className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                                isPlayingThis
                                  ? "bg-[#0d9488] text-white"
                                  : isWatched
                                  ? "bg-emerald-600 text-white"
                                  : "bg-[#0a2540] text-white"
                              }`}
                            >
                              {isWatched && !isPlayingThis ? (
                                <CheckCircle2 className="w-4 h-4" />
                              ) : (
                                String(idx + 1).padStart(2, "0")
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <span
                                className={`text-xs block font-bold leading-snug ${
                                  isPlayingThis ? "text-[#0f766e]" : "text-[#0a2540]"
                                }`}
                              >
                                {video.title}
                              </span>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-[11px] text-slate-500 font-medium">
                                  {video.duration} min
                                </span>
                                {isPlayingThis && (
                                  <span className="text-[11px] font-bold text-[#0d9488]">
                                    • A reproduzir
                                  </span>
                                )}
                                {!isPlayingThis && isWatched && (
                                  <span className="text-[11px] font-bold text-emerald-700">
                                    • Concluída
                                  </span>
                                )}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                      {associatedVideos.length === 0 && (
                        <div className="p-6 text-center text-slate-500 text-xs">
                          Nenhuma aula publicada ainda.
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Quizzes Section */}
                <div className="border-t border-slate-200 pt-8 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#0a2540] text-white flex items-center justify-center">
                        <BookOpen className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-lg text-[#0a2540]">
                          Exercícios de Fixação ({associatedQuizzes.length})
                        </h3>
                        <p className="text-xs text-slate-500">
                          Responda às questões abaixo para consolidar o que aprendeu nas aulas.
                        </p>
                      </div>
                    </div>
                  </div>

                  {associatedQuizzes.length === 0 ? (
                    <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200">
                      <span className="text-xs text-slate-600 font-semibold block">
                        Não existem exercícios complementares para este curso.
                      </span>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5" id="quizzes-grid">
                      {associatedQuizzes.map((quiz, qIdx) => {
                        const selectedOption = selectedAnswers[quiz.id];
                        const status = evaluatedQuizzes[quiz.id];
                        const isCompletedInDb =
                          enrollmentProgress?.completedQuizzes?.includes(quiz.id);

                        return (
                          <div
                            key={quiz.id}
                            className="bg-slate-50 border border-slate-200 p-5 rounded-2xl space-y-4 flex flex-col justify-between"
                            id={`quiz-card-${quiz.id}`}
                          >
                            <div className="space-y-3 text-left">
                              <div className="flex items-center justify-between">
                                <span className="text-xs bg-[#0a2540] text-white font-bold px-3 py-1 rounded-lg">
                                  Questão {qIdx + 1}
                                </span>
                                {(status?.evaluated || isCompletedInDb) && (
                                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                                    <CheckCircle2 className="w-3.5 h-3.5 fill-current" />
                                    Respondida
                                  </span>
                                )}
                              </div>

                              <p className="text-sm font-bold text-[#0a2540] text-left leading-relaxed">
                                {quiz.question}
                              </p>

                              <div className="space-y-2 pt-1">
                                {quiz.options.map((opt, oIdx) => {
                                  const isSelected = selectedOption === oIdx;
                                  const isCorrectOpt = oIdx === quiz.correctIndex;
                                  const hasFinished = status?.evaluated || isCompletedInDb;

                                  let btnClasses =
                                    "w-full text-left p-3 text-xs rounded-xl border transition-colors flex items-start gap-2.5 cursor-pointer ";
                                  if (hasFinished) {
                                    if (isCorrectOpt) {
                                      btnClasses +=
                                        "bg-emerald-50 border-emerald-500 text-emerald-950 font-bold";
                                    } else if (isSelected) {
                                      btnClasses +=
                                        "bg-rose-50 border-rose-500 text-rose-950 font-semibold";
                                    } else {
                                      btnClasses +=
                                        "bg-white border-slate-200 text-slate-500 cursor-not-allowed";
                                    }
                                  } else {
                                    if (isSelected) {
                                      btnClasses +=
                                        "bg-teal-50 border-[#0d9488] text-[#0a2540] font-bold";
                                    } else {
                                      btnClasses +=
                                        "bg-white border-slate-200 hover:border-[#0a2540] text-slate-800";
                                    }
                                  }

                                  return (
                                    <button
                                      key={oIdx}
                                      type="button"
                                      disabled={hasFinished}
                                      onClick={() => handleOptionSelect(quiz.id, oIdx)}
                                      className={btnClasses}
                                    >
                                      <span
                                        className={`font-bold text-[11px] rounded-md px-2 py-0.5 shrink-0 ${
                                          isSelected && !hasFinished
                                            ? "bg-[#0d9488] text-white"
                                            : "bg-[#0a2540] text-white"
                                        }`}
                                      >
                                        {String.fromCharCode(65 + oIdx)}
                                      </span>
                                      <span className="leading-snug">{opt}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {!isCompletedInDb && !status?.evaluated && (
                              <button
                                type="button"
                                disabled={selectedOption === undefined}
                                onClick={() => handleEvaluateAnswer(quiz)}
                                className={`w-full py-2.5 px-4 text-center text-xs font-bold rounded-xl transition-colors text-white cursor-pointer ${
                                  selectedOption === undefined
                                    ? "bg-slate-300 text-slate-500 cursor-not-allowed"
                                    : "bg-[#0a2540] hover:bg-[#163a5f]"
                                }`}
                              >
                                Confirmar resposta
                              </button>
                            )}

                            {status?.evaluated && (
                              <div className="text-left text-xs leading-relaxed pt-1">
                                {status.correct ? (
                                  <div className="text-emerald-950 font-bold bg-emerald-50 p-3 border border-emerald-200 rounded-xl flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                    <span>Resposta correta! O seu progresso foi atualizado.</span>
                                  </div>
                                ) : (
                                  <div className="text-rose-950 bg-rose-50 p-3 border border-rose-200 rounded-xl flex items-start gap-2">
                                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                                    <span>
                                      Resposta incorreta. A opção certa é:{" "}
                                      <strong className="font-bold">
                                        {quiz.options[quiz.correctIndex]}
                                      </strong>
                                    </span>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Final Exam & Certificate Section */}
                <div
                  className="border-t border-slate-200 pt-8 space-y-4"
                  id="final-exam-section"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#0d9488] text-white flex items-center justify-center">
                      <Award className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-lg text-[#0a2540]">
                        Exame Final e Certificado de Participação
                      </h3>
                      <p className="text-xs text-slate-500">
                        Avaliação final do curso para emissão do certificado
                      </p>
                    </div>
                  </div>

                  {enrollmentProgress?.examScore !== undefined ? (
                    enrollmentProgress.examScore >= 80 ? (
                      <div className="p-6 bg-emerald-50/60 border border-emerald-200 rounded-2xl text-left space-y-4">
                        <div className="space-y-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-emerald-600 text-white px-3 py-1 rounded-lg">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Aprovado no Exame Final
                          </span>
                          <h4 className="font-display font-bold text-[#0a2540] text-lg">
                            Aproveitamento Obtido: {enrollmentProgress.examScore}%
                          </h4>
                          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed max-w-2xl">
                            O seu certificado digital de participação na plataforma encontra-se disponível para visualização e impressão.
                          </p>
                          <div className="text-xs text-amber-950 bg-amber-50 p-4 rounded-xl border border-amber-200 flex items-start gap-2.5">
                            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                            <span>
                              <strong>Aviso importante:</strong> O certificado é{" "}
                              <strong>somente de participação na plataforma CursaQi</strong> e aproveitamento prático.{" "}
                              <strong>
                                Não pode ser usado como anexo em concursos de vaga de emprego
                              </strong>
                              .
                            </span>
                          </div>
                        </div>

                        <div className="bg-white p-4 border border-slate-200 rounded-xl text-xs text-slate-700 space-y-1.5 max-w-xl">
                          <span className="block font-bold text-[#0a2540]">
                            Envio do Certificado Físico:
                          </span>
                          <span className="block">
                            O seu{" "}
                            <strong>certificado físico de participação na plataforma</strong>{" "}
                            será assinado pelo Formador Aldo Valige e enviado para:
                          </span>
                          <span className="block bg-slate-50 p-2.5 border border-slate-200 rounded-lg text-xs text-[#0a2540] font-semibold">
                            {currentUser?.address ||
                              "Morada não registada. Atualize no seu Perfil."}
                          </span>
                        </div>

                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              if (
                                enrollmentProgress.examScore !== undefined &&
                                enrollmentProgress.examDate &&
                                enrollmentProgress.certificateId
                              ) {
                                onViewCertificate(
                                  course,
                                  enrollmentProgress.examScore,
                                  enrollmentProgress.examDate,
                                  enrollmentProgress.certificateId
                                );
                              }
                            }}
                            className="inline-flex items-center gap-2 bg-[#0a2540] hover:bg-[#163a5f] text-white text-xs sm:text-sm font-bold py-3 px-6 rounded-xl transition-colors cursor-pointer shadow-sm"
                          >
                            <Award className="w-4 h-4" />
                            <span>Ver Certificado Digital</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="p-6 bg-amber-50 border border-amber-200 rounded-2xl text-left space-y-4">
                        <div className="space-y-1.5">
                          <span className="text-xs font-bold bg-amber-500 text-white px-3 py-1 rounded-lg inline-block">
                            Nota inferior a 80%
                          </span>
                          <h4 className="font-display font-bold text-[#0a2540] text-base mt-1">
                            Obtido {enrollmentProgress.examScore}% (mínimo necessário: 80%).
                          </h4>
                          <p className="text-xs text-slate-700 leading-relaxed max-w-xl">
                            Reveja as videoaulas do curso e realize uma nova tentativa de exame quando estiver preparado.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleStartExam}
                          className="bg-[#0a2540] hover:bg-[#163a5f] text-white text-xs font-bold py-3 px-5 rounded-xl transition-colors cursor-pointer"
                        >
                          Repetir Exame Final
                        </button>
                      </div>
                    )
                  ) : isExamActive ? (
                    <div
                      className="p-6 bg-slate-50 border border-slate-200 rounded-2xl text-left space-y-6"
                      id="exam-taker-container"
                    >
                      <div className="space-y-1 border-b border-slate-200 pb-4">
                        <h4 className="font-display font-bold text-[#0a2540] text-base">
                          Exame de Avaliação Final
                        </h4>
                        <p className="text-xs text-slate-600">
                          Selecione a opção correta para cada uma das{" "}
                          {activeExamQuestions.length} questões abaixo.
                        </p>
                      </div>

                      {examFeedbackError && (
                        <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-950 text-xs font-bold rounded-xl">
                          {examFeedbackError}
                        </div>
                      )}

                      <div className="space-y-4">
                        {activeExamQuestions.map((q, idx) => (
                          <div
                            key={q.id}
                            className="bg-white p-5 rounded-xl border border-slate-200 space-y-3"
                            id={`exam-q-${q.id}`}
                          >
                            <span className="text-xs font-bold text-white bg-[#0a2540] px-3 py-1 rounded-lg inline-block">
                              Questão {idx + 1} de {activeExamQuestions.length}
                            </span>
                            <p className="text-sm font-bold text-[#0a2540] leading-relaxed">
                              {q.question}
                            </p>
                            <div className="space-y-2 pt-1">
                              {q.options.map((opt, oIdx) => {
                                const isSelected = examAnswers[idx] === oIdx;
                                return (
                                  <button
                                    key={oIdx}
                                    type="button"
                                    onClick={() =>
                                      setExamAnswers((prev) => ({ ...prev, [idx]: oIdx }))
                                    }
                                    className={`w-full text-left p-3 text-xs rounded-xl border transition-colors flex items-start gap-3 cursor-pointer ${
                                      isSelected
                                        ? "bg-teal-50 border-[#0d9488] text-[#0a2540] font-bold"
                                        : "bg-slate-50 border-slate-200 hover:bg-white text-slate-800"
                                    }`}
                                  >
                                    <span
                                      className={`font-bold text-[11px] px-2 py-0.5 rounded-md shrink-0 ${
                                        isSelected
                                          ? "bg-[#0d9488] text-white"
                                          : "bg-[#0a2540] text-white"
                                      }`}
                                    >
                                      {String.fromCharCode(65 + oIdx)}
                                    </span>
                                    <span className="leading-snug">{opt}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-4 border-t border-slate-200">
                        <button
                          type="button"
                          onClick={() => {
                            setIsExamActive(false);
                            setExamAnswers({});
                            setExamFeedbackError("");
                          }}
                          className="px-5 py-3 bg-white hover:bg-slate-100 text-[#0a2540] font-bold text-xs rounded-xl cursor-pointer border border-slate-200"
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          onClick={handleSubmitFinalExam}
                          className="flex-1 bg-[#0d9488] hover:bg-[#0f766e] text-white font-bold text-xs sm:text-sm py-3.5 px-6 rounded-xl cursor-pointer text-center transition-colors"
                        >
                          Submeter Exame Final
                        </button>
                      </div>
                    </div>
                  ) : examQuestionsAvailable.length === 0 ? (
                    <div className="p-5 bg-amber-50 border border-amber-200 rounded-2xl text-left space-y-1">
                      <h4 className="font-display font-bold text-amber-950 text-sm">
                        Exame Final em Preparação
                      </h4>
                      <p className="text-xs text-amber-900 leading-relaxed">
                        O banco de questões para o exame final deste curso está a ser atualizado pelo formador.
                      </p>
                    </div>
                  ) : (
                    <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl text-left space-y-4">
                      <p className="text-xs sm:text-sm text-slate-700 max-w-2xl leading-relaxed">
                        Realize o exame final composto por{" "}
                        <strong>
                          {examQuestionsAvailable.length} questões de escolha múltipla
                        </strong>
                        . É exigida uma classificação mínima de 80% para emitir o seu certificado.
                      </p>

                      <div className="bg-white p-4 border border-slate-200 rounded-xl text-xs text-slate-700 max-w-2xl space-y-2">
                        <div>
                          <strong>Certificado Digital e Físico:</strong> Após aprovação, terá acesso imediato ao certificado digital e direito ao envio gratuito do{" "}
                          <strong>certificado físico de participação na plataforma</strong>.
                        </div>
                        <div className="text-xs text-amber-950 bg-amber-50 px-3.5 py-2.5 rounded-lg border border-amber-200">
                          <strong>Nota Obrigatória:</strong> O certificado comprova exclusivamente a participação na plataforma CursaQi e não pode ser anexado a concursos de vaga de emprego.
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleStartExam}
                        className="inline-flex items-center gap-2 bg-[#0a2540] hover:bg-[#163a5f] text-white text-xs sm:text-sm font-bold py-3 px-6 rounded-xl transition-colors cursor-pointer"
                      >
                        <Award className="w-4 h-4" />
                        <span>Iniciar Exame Final</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Non-enrolled Course Overview */
              <div
                className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start"
                id="modal-split-layout"
              >
                <div className="md:col-span-5 space-y-4 text-left" id="modal-split-left">
                  <div
                    className="relative w-full aspect-video bg-[#0a2540] border border-slate-200 rounded-2xl overflow-hidden"
                    id="modal-image-wrapper"
                  >
                    <img
                      src={course.image}
                      alt={course.title}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div
                    className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center gap-3.5"
                    id="modal-instructor-wrap"
                  >
                    <div
                      className="w-11 h-11 rounded-xl bg-[#0a2540] text-white flex items-center justify-center font-bold text-xs shrink-0"
                      id="instructor-avatar"
                    >
                      {course.instructorAvatar ||
                        course.instructorName.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex flex-col text-left">
                      <span className="text-sm font-bold text-[#0a2540] leading-tight">
                        {course.instructorName}
                      </span>
                      <span className="text-xs text-slate-600 mt-0.5">
                        {course.instructorTitle || "Formador Principal"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-7 space-y-5 text-left" id="modal-split-right">
                  <div>
                    <h3 className="text-base font-bold text-[#0a2540] mb-1.5">
                      Sobre este curso
                    </h3>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {course.description}
                    </p>
                  </div>

                  {!currentUser ? (
                    <div className="bg-[#0a2540] text-white p-6 rounded-2xl border border-slate-800 space-y-3">
                      <h4 className="text-base font-bold text-white">
                        Acesso para Estudantes Registados
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                        Inicie sessão ou crie a sua conta gratuita para assistir às videoaulas e realizar os exercícios deste curso.
                      </p>
                      <button
                        type="button"
                        onClick={onTriggerAuth}
                        className="bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs sm:text-sm font-bold py-3 px-5 rounded-xl transition-colors cursor-pointer"
                      >
                        Iniciar Sessão ou Criar Conta
                      </button>
                    </div>
                  ) : (
                    <div className="bg-slate-50 border border-slate-200 p-6 rounded-2xl space-y-3 text-slate-900">
                      <h4 className="text-base font-bold text-[#0a2540]">
                        Confirmar Inscrição no Curso
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        Confirme a sua inscrição abaixo para aceder imediatamente a todas as aulas em vídeo e exercícios.
                      </p>
                      <button
                        type="button"
                        onClick={() => onEnrollCourse(course.id)}
                        className="w-full bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs sm:text-sm font-bold py-3.5 px-6 rounded-xl transition-colors cursor-pointer"
                      >
                        Confirmar Inscrição Gratuita
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Footer Bar */}
          <div
            className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between"
            id="modal-footer-wrapper"
          >
            <span className="text-xs text-slate-500 font-semibold">
              CursaQi • Ensino Prático de Informática
            </span>

            <div className="flex items-center justify-end gap-2.5">
              <button
                onClick={() => onToggleWishlist(course.id)}
                className={`inline-flex items-center gap-1.5 py-2.5 px-4 rounded-xl border cursor-pointer text-xs font-bold transition-colors ${
                  isWishlisted
                    ? "border-rose-700 text-white bg-rose-600"
                    : "border-slate-200 text-[#0a2540] hover:border-[#0a2540] bg-white"
                }`}
                id="modal-wishlist-toggle-btn"
              >
                <Heart className={`w-3.5 h-3.5 ${isWishlisted ? "fill-current" : ""}`} />
                <span>{isWishlisted ? "Guardado" : "Guardar curso"}</span>
              </button>

              <button
                onClick={onClose}
                className="py-2.5 px-5 bg-[#0a2540] hover:bg-[#163a5f] text-white text-xs font-bold rounded-xl cursor-pointer transition-colors"
              >
                Fechar Sala de Aula
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
