import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Heart,
  HelpCircle,
  Lock,
  MessageSquare,
  PlayCircle,
  RotateCcw,
} from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { getModuleQuizQuestions, isLessonLocked } from '../lib/lmsData';
import { Link } from '../lib/router';
import { extractWistiaId } from '../lib/supabase';

type ClassroomTab = 'visao' | 'materiais' | 'duvidas' | 'anotacoes' | 'quiz';

declare global {
  interface WistiaVideo {
    bind: (event: string, callback: (...args: unknown[]) => void) => void;
    unbind: (event: string, callback?: (...args: unknown[]) => void) => void;
    time: () => number;
    duration: () => number;
  }

  interface Window {
    _wq?: Array<{
      id: string;
      onReady?: (video: WistiaVideo) => void;
    }>;
    Wistia?: {
      api?: (idOrEl: string | HTMLElement) => WistiaVideo | undefined;
    };
  }
}

function ensureWistiaApiLoaded(): void {
  if (typeof document === 'undefined') return;
  if (document.querySelector('script[data-wistia-api="true"]')) return;
  const script = document.createElement('script');
  script.src = 'https://fast.wistia.com/assets/external/E-v1.js';
  script.async = true;
  script.dataset.wistiaApi = 'true';
  document.head.appendChild(script);
}

function formatSeconds(sec: number): string {
  const clamped = Math.max(0, Math.floor(sec));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function ClassroomPlayerPage({ courseId }: { courseId: string }) {
  const {
    courses,
    courseQuizzes,
    enrollments,
    user,
    toggleLessonComplete,
    toggleFavoriteLesson,
    setLessonPosition,
    setLessonNote,
    addLessonComment,
    replyToComment,
    submitModuleQuiz,
    getCourseProgress,
    notify,
  } = useApp();

  const course = courses.find((c) => c.id === courseId) ?? courses[0];
  const enrollment = enrollments.find((e) => e.courseId === course.id);
  const completedIds = enrollment?.completedLessonIds ?? [];
  const favoriteLessonIds = enrollment?.favoriteLessonIds ?? [];
  const savedPositions = enrollment?.lessonPositions ?? {};
  const quizScores = enrollment?.quizScores ?? {};

  const flatLessons = useMemo(
    () =>
      course.modules.flatMap((mod, mIdx) =>
        mod.lessons.map((les, lIdx) => ({
          module: mod,
          lesson: les,
          modLabel: `Módulo ${mIdx + 1} • Aula ${mIdx + 1}.${lIdx + 1}`,
        }))
      ),
    [course]
  );

  const initialLessonId = useMemo(() => {
    const firstIncompleteIndex = flatLessons.findIndex(
      (f) => !completedIds.includes(f.lesson.id)
    );
    const maxUnlockedIdx =
      firstIncompleteIndex === -1 ? Math.max(0, flatLessons.length - 1) : firstIncompleteIndex;
    const lastIdx = flatLessons.findIndex((f) => f.lesson.id === enrollment?.lastLessonId);
    if (lastIdx >= 0 && lastIdx <= maxUnlockedIdx) {
      return flatLessons[lastIdx].lesson.id;
    }
    return flatLessons[maxUnlockedIdx]?.lesson.id ?? flatLessons[0]?.lesson.id ?? '';
  }, [flatLessons, enrollment?.lastLessonId]);

  const [activeLessonId, setActiveLessonId] = useState(initialLessonId);
  const [activeTab, setActiveTab] = useState<ClassroomTab>('visao');
  const [currentTime, setCurrentTime] = useState(0);
  const [noteDraft, setNoteDraft] = useState('');
  const [commentDraft, setCommentDraft] = useState('');
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');
  const [lessonSearch, setLessonSearch] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const wistiaTimeRef = useRef<number>(0);
  const completedIdsRef = useRef<string[]>(completedIds);
  const markedThisSessionRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    completedIdsRef.current = completedIds;
  }, [completedIds]);

  const flatIndexById = useMemo(() => {
    const map = new Map<string, number>();
    flatLessons.forEach((item, idx) => map.set(item.lesson.id, idx));
    return map;
  }, [flatLessons]);

  const isSequentialLocked = (lessonId: string): boolean => {
    const idx = flatIndexById.get(lessonId) ?? 0;
    if (idx <= 0) return false;
    return !completedIds.includes(flatLessons[idx - 1].lesson.id);
  };

  const currentIndex = Math.max(
    0,
    flatLessons.findIndex((item) => item.lesson.id === activeLessonId)
  );
  const currentEntry = flatLessons[currentIndex] ?? flatLessons[0];
  const currentLesson = currentEntry.lesson;
  const currentModule = currentEntry.module;
  const dateLocked = isLessonLocked(currentLesson.releaseDate);
  const seqLocked = isSequentialLocked(currentLesson.id);
  const lessonLocked = dateLocked || seqLocked;
  const currentCompleted = completedIds.includes(currentLesson.id);
  const hasNextLesson = currentIndex < flatLessons.length - 1;
  const progress = getCourseProgress(course.id);
  const isLessonFav = favoriteLessonIds.includes(currentLesson.id);
  const wistiaId = extractWistiaId(currentLesson.wistiaUrl);
  const quizQuestions = useMemo(() => {
    const dbQuestions = courseQuizzes[course.id];
    if (dbQuestions && dbQuestions.length > 0) return dbQuestions;
    return getModuleQuizQuestions(currentModule.title);
  }, [course.id, courseQuizzes, currentModule.title]);
  const savedQuizScore = quizScores[currentModule.id];

  useEffect(() => {
    setNoteDraft(enrollment?.notes[activeLessonId] ?? '');
  }, [activeLessonId, enrollment?.notes]);

  useEffect(() => {
    setQuizAnswers({});
    setQuizSubmitted(false);
  }, [currentModule.id]);

  // Liga o player real Wistia e marca automaticamente a aula como concluída ao terminar o vídeo.
  useEffect(() => {
    if (lessonLocked || !wistiaId) return;
    ensureWistiaApiLoaded();

    let cancelled = false;
    let boundVideo: WistiaVideo | null = null;
    const lessonId = currentLesson.id;
    const savedTime = savedPositions[lessonId] ?? 0;
    wistiaTimeRef.current = savedTime;
    setCurrentTime(savedTime);

    const markCurrentDone = () => {
      if (cancelled) return;
      if (
        completedIdsRef.current.includes(lessonId) ||
        markedThisSessionRef.current.has(lessonId)
      ) {
        return;
      }
      markedThisSessionRef.current.add(lessonId);
      toggleLessonComplete(course.id, lessonId);
      notify(
        hasNextLesson
          ? 'Vídeo concluído! A próxima aula foi desbloqueada.'
          : 'Parabéns! Concluiu todas as aulas deste curso.'
      );
    };

    const onTimeChange = () => {
      if (!boundVideo || cancelled) return;
      const t = Number(boundVideo.time()) || 0;
      const d = Number(boundVideo.duration()) || 0;
      const floored = Math.floor(t);
      wistiaTimeRef.current = floored;
      setCurrentTime(floored);
      if (floored > 0 && floored % 10 === 0) {
        setLessonPosition(course.id, lessonId, floored);
      }
      // Fallback: se chegou aos últimos 1.5s do vídeo, conclui automaticamente.
      if (d > 0 && t >= d - 1.5) {
        markCurrentDone();
      }
    };

    const onPercentWatched = (percent: unknown) => {
      if (typeof percent === 'number' && percent >= 0.95) {
        markCurrentDone();
      }
    };

    const onEnd = () => {
      markCurrentDone();
    };

    const attachVideo = (video: WistiaVideo | undefined) => {
      if (!video || cancelled || boundVideo === video) return;
      boundVideo = video;
      video.bind('timechange', onTimeChange);
      video.bind('percentwatchedchanged', onPercentWatched);
      video.bind('end', onEnd);
    };

    // 1. Regista callback oficial na fila _wq
    window._wq = window._wq || [];
    window._wq.push({
      id: wistiaId,
      onReady: (video) => {
        attachVideo(video);
      },
    });

    // 2. Caso o script E-v1.js já esteja carregado, tenta ligar imediatamente
    const apiVideo = window.Wistia?.api?.(wistiaId);
    if (apiVideo) {
      attachVideo(apiVideo);
    }

    // 3. Fallback via postMessage do iframe Wistia
    const handlePostMessage = (event: MessageEvent) => {
      if (typeof event.origin === 'string' && !event.origin.includes('wistia')) return;
      const payload = event.data;
      if (!payload) return;
      const eventName =
        typeof payload === 'string'
          ? payload
          : typeof payload === 'object'
            ? (payload as { event?: string; method?: string }).event ||
              (payload as { event?: string; method?: string }).method
            : '';
      if (eventName === 'end' || eventName === 'ended') {
        markCurrentDone();
      }
    };
    window.addEventListener('message', handlePostMessage);

    // 4. Re-tenta ligar ao Wistia.api caso o iframe/div termine de montar depois
    const poll = window.setInterval(() => {
      if (boundVideo || cancelled) {
        window.clearInterval(poll);
        return;
      }
      const v = window.Wistia?.api?.(wistiaId);
      if (v) {
        attachVideo(v);
        window.clearInterval(poll);
      }
    }, 500);

    return () => {
      cancelled = true;
      window.clearInterval(poll);
      window.removeEventListener('message', handlePostMessage);
      if (boundVideo) {
        try {
          boundVideo.unbind('timechange', onTimeChange);
          boundVideo.unbind('percentwatchedchanged', onPercentWatched);
          boundVideo.unbind('end', onEnd);
        } catch {
          // Ignora erros ao desligar player removido
        }
      }
    };
  }, [wistiaId, lessonLocked, currentLesson.id, course.id, hasNextLesson]);

  const selectLesson = (id: string) => {
    if (isSequentialLocked(id)) {
      notify('Conclua o vídeo anterior para desbloquear esta aula.', 'info');
      return;
    }
    setActiveLessonId(id);
    setCurrentTime(savedPositions[id] ?? 0);
  };

  const handleNext = () => {
    if (!currentCompleted) {
      notify('Termine de assistir ao vídeo atual para avançar para a próxima aula.', 'info');
      return;
    }
    const nextEntry = flatLessons[currentIndex + 1];
    if (nextEntry) {
      selectLesson(nextEntry.lesson.id);
    }
  };

  const handlePrev = () => {
    const prevEntry = flatLessons[currentIndex - 1];
    if (prevEntry) {
      selectLesson(prevEntry.lesson.id);
    }
  };

  const handleSaveNote = () => {
    setLessonNote(course.id, currentLesson.id, noteDraft);
  };

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentDraft.trim()) return;
    addLessonComment(course.id, currentModule.id, currentLesson.id, commentDraft);
    setCommentDraft('');
  };

  const handleSubmitReply = (e: React.FormEvent, commentId: string) => {
    e.preventDefault();
    if (!replyDraft.trim()) return;
    replyToComment(course.id, currentModule.id, currentLesson.id, commentId, replyDraft);
    setReplyDraft('');
    setReplyingId(null);
  };

  const handleSubmitQuiz = () => {
    const answered = Object.keys(quizAnswers).length;
    if (answered < quizQuestions.length) {
      notify('Responda a todas as perguntas antes de submeter.', 'error');
      return;
    }
    const correct = quizQuestions.filter((q) => quizAnswers[q.id] === q.correctIndex).length;
    const score = Math.round((correct / quizQuestions.length) * 100);
    setQuizSubmitted(true);
    submitModuleQuiz(course.id, currentModule.id, score);
  };

  const extractedTimestamps = useMemo(() => {
    const matches = noteDraft.match(/\[\d{1,2}:\d{2}\]/g) ?? [];
    return Array.from(new Set(matches));
  }, [noteDraft]);

  return (
    <div className="bg-light-background text-light-on-background font-body min-h-screen flex flex-col">
      {/* Barra superior fixa da Sala de Aula */}
      <header className="fixed top-0 inset-x-0 z-40 h-16 bg-light-surface-container-lowest border-b border-light-outline-variant px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to="/painel"
            className="inline-flex items-center gap-1.5 text-light-on-surface-variant hover:text-light-primary font-body text-label-lg shrink-0 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Voltar</span>
          </Link>
          <span className="text-light-outline-variant hidden sm:inline">|</span>
          <h1 className="font-headline text-title-md text-light-on-surface truncate">
            {course.title}
          </h1>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden md:flex items-center gap-2.5">
            <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
              {progress.percent}% concluído
            </span>
            <div className="w-28 h-2 bg-light-surface-container rounded-sm overflow-hidden">
              <div
                className="h-full bg-accent rounded-sm transition-all duration-300"
                style={{ width: `${progress.percent}%` }}
              />
            </div>
          </div>
          <SafeImage
            src={user.avatarUrl}
            alt={user.name}
            className="w-8 h-8 rounded-full object-cover shrink-0 border border-border-default"
          />
        </div>
      </header>

      {/* Layout dividido */}
      <main className="flex-1 pt-16 max-w-[1440px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 items-start">
        {/* Coluna esquerda: Player + Navegação + Abas */}
        <div className="lg:col-span-8 flex flex-col gap-6 p-4 sm:p-6">
          {/* Player Wistia real (sem player de teste) */}
          <div className="bg-light-on-surface rounded-md overflow-hidden border border-light-outline-variant shadow-sm">
            <div className="aspect-video relative flex items-center justify-center bg-light-on-surface">
              {lessonLocked ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white px-6 text-center bg-light-on-surface">
                  <div className="w-14 h-14 rounded-full bg-white/15 flex items-center justify-center">
                    <Lock className="w-7 h-7" />
                  </div>
                  <h3 className="font-headline text-title-lg">
                    {dateLocked ? 'Aula Agendada' : 'Aula Bloqueada'}
                  </h3>
                  <p className="font-body text-body-sm opacity-90 max-w-md">
                    {dateLocked ? (
                      <>
                        Este conteúdo será libertado automaticamente em{' '}
                        <strong className="font-mono">{currentLesson.releaseDate}</strong>.
                      </>
                    ) : (
                      'Termine de assistir ao vídeo anterior para desbloquear esta aula.'
                    )}
                  </p>
                </div>
              ) : wistiaId ? (
                <div
                  key={wistiaId}
                  className={`wistia_embed wistia_async_${wistiaId} seo=false videoFoam=false w-full h-full`}
                  style={{ width: '100%', height: '100%' }}
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white px-6 text-center">
                  <PlayCircle className="w-12 h-12 text-white/60" />
                  <h3 className="font-headline text-title-md">Vídeo Wistia indisponível</h3>
                  <p className="font-body text-body-sm text-white/80 max-w-md">
                    O link Wistia desta aula ainda não foi configurado no painel administrativo.
                  </p>
                </div>
              )}
            </div>
            <div className="bg-light-on-surface text-white/85 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 text-xs">
              <span>
                {currentCompleted
                  ? 'Vídeo concluído — próxima aula desbloqueada.'
                  : 'Assista até ao final do vídeo para desbloquear a próxima aula.'}
              </span>
              <span className="font-mono tabular-nums text-white/70">
                {currentLesson.duration}
              </span>
            </div>
          </div>

          {/* Título da aula + Botões de navegação */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-light-outline-variant">
            <div className="min-w-0">
              <span className="font-body text-label-md text-light-primary">
                {currentEntry.modLabel}
              </span>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                {currentLesson.title.replace(/^\d+\.\d+\s*/, '')}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => toggleFavoriteLesson(course.id, currentLesson.id)}
                aria-label={isLessonFav ? 'Remover aula dos favoritos' : 'Favoritar aula'}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md border font-body text-label-md transition-colors ${
                  isLessonFav
                    ? 'border-danger/40 bg-danger/5 text-danger'
                    : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:text-danger'
                }`}
              >
                <Heart className={`w-4 h-4 ${isLessonFav ? 'fill-danger' : ''}`} />
                <span className="hidden sm:inline">{isLessonFav ? 'Favorita' : 'Favoritar'}</span>
              </button>
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={handlePrev}
                className="inline-flex items-center gap-1 bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface px-3.5 py-2 rounded-md font-body text-label-md hover:bg-light-surface-container-low disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Anterior</span>
              </button>
              <button
                type="button"
                disabled={!hasNextLesson || !currentCompleted}
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 bg-accent text-on-accent px-4 py-2 rounded-md font-body text-label-md shadow-sm hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
              >
                {currentCompleted ? (
                  <>
                    <span>{hasNextLesson ? 'Próxima aula' : 'Concluído'}</span>
                    {hasNextLesson ? (
                      <ChevronRight className="w-4 h-4" />
                    ) : (
                      <Check className="w-4 h-4" />
                    )}
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5" />
                    <span>Próxima bloqueada</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Abas abaixo do vídeo */}
          <div>
            <div
              role="tablist"
              aria-label="Recursos da aula"
              className="flex flex-wrap border-b border-light-outline-variant gap-x-6 gap-y-2"
            >
              {(
                [
                  { id: 'visao', label: 'Visão Geral' },
                  { id: 'materiais', label: `Materiais (${currentLesson.materials.length})` },
                  { id: 'duvidas', label: `Dúvidas (${currentLesson.comments.length})` },
                  { id: 'anotacoes', label: 'Anotações' },
                  {
                    id: 'quiz',
                    label: savedQuizScore !== undefined ? `Quiz (${savedQuizScore}%)` : 'Quiz',
                  },
                ] as const
              ).map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`pb-3 font-body text-label-lg border-b-2 transition-colors whitespace-nowrap ${
                      active
                        ? 'text-light-primary border-light-primary'
                        : 'text-light-on-surface-variant border-transparent hover:text-light-on-surface'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {activeTab === 'visao' && (
              <div className="pt-5 flex flex-col gap-3">
                <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
                  {currentLesson.summary}
                </p>
                <p className="font-mono text-label-sm text-light-outline">
                  Origem do vídeo (Wistia): {currentLesson.wistiaUrl}
                </p>
              </div>
            )}

            {activeTab === 'materiais' && (
              <div className="pt-5 flex flex-col gap-3">
                {currentLesson.materials.length === 0 ? (
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Esta aula não possui ficheiros anexos.
                  </p>
                ) : (
                  currentLesson.materials.map((mat) => (
                    <div
                      key={mat.id}
                      className="flex items-center justify-between gap-4 p-4 rounded-md border border-light-outline-variant bg-light-surface-container-lowest"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <FileText className="w-5 h-5 text-light-primary shrink-0" />
                        <div className="min-w-0">
                          <p className="font-headline text-label-lg text-light-on-surface truncate">
                            {mat.title}
                          </p>
                          <p className="font-mono text-label-sm text-light-on-surface-variant">
                            {mat.type.toUpperCase()} • {mat.size}
                          </p>
                        </div>
                      </div>
                      {mat.url ? (
                        <a
                          href={mat.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-light-primary font-body text-label-lg hover:underline whitespace-nowrap shrink-0"
                        >
                          <Download className="w-4 h-4" />
                          <span>Baixar</span>
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => notify(`A transferir ${mat.title}...`)}
                          className="inline-flex items-center gap-1.5 text-light-primary font-body text-label-lg hover:underline whitespace-nowrap shrink-0"
                        >
                          <Download className="w-4 h-4" />
                          <span>Baixar</span>
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'duvidas' && (
              <div className="pt-5 flex flex-col gap-4">
                <form onSubmit={handlePostComment} className="flex flex-col gap-2.5">
                  <textarea
                    rows={2}
                    value={commentDraft}
                    onChange={(e) => setCommentDraft(e.target.value)}
                    placeholder="Escreva a sua dúvida sobre esta aula..."
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-3 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="bg-light-primary text-light-on-primary px-4 py-2 rounded-md font-body text-label-lg hover:opacity-90"
                    >
                      Enviar dúvida
                    </button>
                  </div>
                </form>

                {currentLesson.comments.length === 0 ? (
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Ainda não há dúvidas nesta aula. Seja o primeiro a perguntar!
                  </p>
                ) : (
                  currentLesson.comments.map((comment) => (
                    <div
                      key={comment.id}
                      className="p-4 rounded-md border border-light-outline-variant bg-light-surface-container-lowest flex flex-col gap-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-headline text-label-lg text-light-on-surface">
                          {comment.author}
                        </span>
                        <span className="font-body text-body-sm text-light-on-surface-variant">
                          {comment.createdAt}
                        </span>
                      </div>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {comment.content}
                      </p>

                      {(comment.replies ?? []).length > 0 && (
                        <div className="pl-4 border-l-2 border-light-primary/30 space-y-2.5">
                          {(comment.replies ?? []).map((rep) => (
                            <div
                              key={rep.id}
                              className="bg-light-surface rounded-md p-3 border border-light-outline-variant/60"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                                <span className="text-xs font-bold text-light-on-surface flex items-center gap-1.5">
                                  <span>{rep.author}</span>
                                  {rep.role !== 'student' && (
                                    <span className="text-[10px] uppercase tracking-wide bg-light-primary-container text-light-primary px-1.5 py-0.5 rounded-sm">
                                      Instrutor
                                    </span>
                                  )}
                                </span>
                                <span className="text-[11px] text-light-outline">
                                  {rep.createdAt}
                                </span>
                              </div>
                              <p className="text-xs sm:text-sm text-light-on-surface-variant">
                                {rep.content}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      {replyingId === comment.id ? (
                        <form
                          onSubmit={(e) => handleSubmitReply(e, comment.id)}
                          className="flex gap-2 pt-1"
                        >
                          <input
                            type="text"
                            value={replyDraft}
                            onChange={(e) => setReplyDraft(e.target.value)}
                            placeholder="Escrever resposta..."
                            className="flex-1 rounded-md border border-light-outline-variant bg-light-surface px-3 py-1.5 text-sm focus:border-light-primary focus:outline-none"
                          />
                          <button
                            type="submit"
                            className="px-3 py-1.5 rounded-md bg-light-primary text-white text-xs font-semibold"
                          >
                            Responder
                          </button>
                          <button
                            type="button"
                            onClick={() => setReplyingId(null)}
                            className="px-2 py-1.5 text-xs text-light-on-surface-variant"
                          >
                            Cancelar
                          </button>
                        </form>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setReplyingId(comment.id);
                            setReplyDraft('');
                          }}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-light-primary hover:underline self-start"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>Responder</span>
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'anotacoes' && (
              <div className="pt-5 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Clique num tempo guardado para saltar diretamente para esse minuto.
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setNoteDraft((prev) =>
                        `${prev ? `${prev.trimEnd()}\n` : ''}[${formatSeconds(currentTime)}] `
                      )
                    }
                    className="font-mono text-xs font-semibold px-2.5 py-1 rounded-md border border-light-outline-variant bg-light-surface hover:border-light-primary hover:text-light-primary transition-colors"
                  >
                    + Inserir [{formatSeconds(currentTime)}]
                  </button>
                </div>

                {extractedTimestamps.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {extractedTimestamps.map((ts) => (
                      <span
                        key={ts}
                        className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-sm bg-light-primary-container text-light-primary"
                      >
                        {ts}
                      </span>
                    ))}
                  </div>
                )}

                <textarea
                  rows={4}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder={`Escreva uma anotação no minuto ${formatSeconds(currentTime)}...`}
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-3 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleSaveNote}
                    className="bg-light-primary text-light-on-primary px-4 py-2 rounded-md font-body text-label-lg hover:opacity-90"
                  >
                    Guardar anotação
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'quiz' && (
              <div className="pt-5 flex flex-col gap-5">
                <div className="flex flex-wrap items-center justify-between gap-2 p-4 rounded-md bg-light-surface border border-light-outline-variant">
                  <div className="flex items-center gap-2.5">
                    <HelpCircle className="w-5 h-5 text-light-primary shrink-0" />
                    <div>
                      <p className="font-headline text-label-lg text-light-on-surface">
                        Avaliação: {currentModule.title}
                      </p>
                      <p className="text-xs text-light-on-surface-variant">
                        Acerte pelo menos 70% para concluir o desafio deste módulo.
                      </p>
                    </div>
                  </div>
                  {savedQuizScore !== undefined && (
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold font-mono ${
                        savedQuizScore >= 70
                          ? 'bg-accent-subtle text-on-accent-subtle'
                          : 'bg-warning-container text-on-warning-container'
                      }`}
                    >
                      <Award className="w-3.5 h-3.5" />
                      <span>Melhor: {savedQuizScore}%</span>
                    </span>
                  )}
                </div>

                <div className="space-y-4">
                  {quizQuestions.map((q, qIdx) => {
                    const selected = quizAnswers[q.id];
                    return (
                      <div
                        key={q.id}
                        className="p-4 rounded-md border border-light-outline-variant bg-light-surface-container-lowest space-y-3"
                      >
                        <p className="font-headline text-label-lg text-light-on-surface">
                          {qIdx + 1}. {q.question}
                        </p>
                        <div className="space-y-2">
                          {q.options.map((opt, oIdx) => {
                            const isChosen = selected === oIdx;
                            const isCorrect = q.correctIndex === oIdx;
                            let stateStyle =
                              'border-light-outline-variant bg-light-surface hover:border-light-primary/40';
                            if (quizSubmitted) {
                              if (isCorrect) {
                                stateStyle = 'border-accent bg-accent-subtle text-on-accent-subtle';
                              } else if (isChosen && !isCorrect) {
                                stateStyle =
                                  'border-danger bg-light-error-container/50 text-light-on-error-container';
                              }
                            } else if (isChosen) {
                              stateStyle =
                                'border-light-primary bg-light-primary-container text-light-on-primary-container';
                            }

                            return (
                              <label
                                key={opt}
                                className={`flex items-start gap-2.5 p-3 rounded-md border cursor-pointer transition-colors text-sm ${stateStyle}`}
                              >
                                <input
                                  type="radio"
                                  name={q.id}
                                  disabled={quizSubmitted}
                                  checked={isChosen}
                                  onChange={() =>
                                    setQuizAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                                  }
                                  className="mt-0.5 text-light-primary"
                                />
                                <span>{opt}</span>
                                {quizSubmitted && isCorrect && (
                                  <CheckCircle2 className="w-4 h-4 text-accent ml-auto shrink-0" />
                                )}
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2.5">
                  {quizSubmitted ? (
                    <button
                      type="button"
                      onClick={() => {
                        setQuizAnswers({});
                        setQuizSubmitted(false);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-light-outline-variant bg-light-surface text-sm font-semibold hover:bg-light-surface-container-low"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Tentar Novamente</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSubmitQuiz}
                      className="inline-flex items-center gap-2 bg-accent text-on-accent px-5 py-2.5 rounded-md font-body text-label-lg hover:opacity-90"
                    >
                      <Check className="w-4 h-4" />
                      <span>Submeter Respostas</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Coluna direita: Lista de módulos/aulas com busca, favoritos e drip */}
        <aside className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-light-outline-variant bg-light-surface-container-lowest lg:min-h-[calc(100vh-4rem)] flex flex-col">
          <div className="px-5 py-4 border-b border-light-outline-variant space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-title-md text-light-on-surface">Conteúdo</h2>
              <span className="font-mono text-body-sm text-light-on-surface-variant tabular-nums">
                {progress.completed}/{progress.total} aulas
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="search"
                value={lessonSearch}
                onChange={(e) => setLessonSearch(e.target.value)}
                placeholder="Procurar aula..."
                aria-label="Procurar aula"
                className="flex-1 min-w-0 rounded-md border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setOnlyFavorites((v) => !v)}
                aria-label="Filtrar aulas favoritas"
                title="Aulas favoritas"
                className={`inline-flex items-center justify-center w-9 h-8 rounded-md border shrink-0 transition-colors ${
                  onlyFavorites
                    ? 'border-danger/40 bg-danger/10 text-danger'
                    : 'border-light-outline-variant bg-light-surface text-light-on-surface-variant hover:text-danger'
                }`}
              >
                <Heart className={`w-4 h-4 ${onlyFavorites ? 'fill-danger' : ''}`} />
              </button>
            </div>
          </div>

          <div className="divide-y divide-light-outline-variant">
            {course.modules.map((mod) => {
              const q = lessonSearch.trim().toLowerCase();
              const visibleLessons = mod.lessons.filter((l) => {
                if (onlyFavorites && !favoriteLessonIds.includes(l.id)) return false;
                if (q && !l.title.toLowerCase().includes(q)) return false;
                return true;
              });
              if ((q || onlyFavorites) && visibleLessons.length === 0) return null;
              const containsActive = mod.lessons.some((l) => l.id === activeLessonId);
              const modScore = quizScores[mod.id];
              return (
                <details
                  key={mod.id}
                  open={Boolean(q || onlyFavorites) || containsActive}
                  className="group"
                >
                  <summary className="px-5 py-3.5 cursor-pointer list-none flex items-center justify-between gap-2 bg-light-surface hover:bg-light-surface-container-low">
                    <div className="min-w-0 flex items-center gap-2">
                      <span className="font-headline text-label-lg text-light-on-surface truncate">
                        {mod.title}
                      </span>
                      {modScore !== undefined && modScore >= 70 && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-accent shrink-0" />
                      )}
                    </div>
                    <ChevronDown
                      className="w-4 h-4 text-light-on-surface-variant transition-transform group-open:rotate-180 shrink-0"
                      aria-hidden="true"
                    />
                  </summary>
                  <div className="divide-y divide-light-outline-variant">
                    {visibleLessons.map((lesson) => {
                      const active = lesson.id === activeLessonId;
                      const done = completedIds.includes(lesson.id);
                      const dLocked = isLessonLocked(lesson.releaseDate);
                      const sLocked = isSequentialLocked(lesson.id);
                      const locked = dLocked || sLocked;
                      const fav = favoriteLessonIds.includes(lesson.id);
                      return (
                        <div
                          key={lesson.id}
                          className={`flex items-center gap-3 px-5 py-3 transition-colors ${
                            active
                              ? 'bg-light-primary-container'
                              : locked
                                ? 'opacity-65'
                                : 'hover:bg-light-surface'
                          }`}
                        >
                          {locked ? (
                            <Lock
                              className="w-4 h-4 text-light-outline shrink-0"
                              aria-label="Aula bloqueada"
                            />
                          ) : done ? (
                            <CheckCircle2
                              className="w-4 h-4 text-accent shrink-0"
                              aria-label="Aula concluída"
                            />
                          ) : (
                            <PlayCircle
                              className={`w-4 h-4 shrink-0 ${
                                active ? 'text-light-primary' : 'text-light-outline'
                              }`}
                            />
                          )}
                          <button
                            type="button"
                            disabled={locked}
                            onClick={() => selectLesson(lesson.id)}
                            title={
                              sLocked
                                ? 'Termine o vídeo anterior para desbloquear esta aula'
                                : dLocked
                                  ? `Disponível em ${lesson.releaseDate}`
                                  : lesson.title
                            }
                            className={`text-left font-body text-body-sm flex-1 min-w-0 truncate ${
                              active
                                ? 'font-semibold text-light-on-primary-container'
                                : locked
                                  ? 'text-light-outline cursor-not-allowed'
                                  : 'text-light-on-surface'
                            }`}
                          >
                            {lesson.title}
                          </button>
                          {fav && <Heart className="w-3.5 h-3.5 text-danger fill-danger shrink-0" />}
                          <span
                            className={`font-mono text-xs tabular-nums shrink-0 ${
                              active ? 'text-light-on-primary-container' : 'text-light-outline'
                            }`}
                          >
                            {dLocked ? lesson.releaseDate : lesson.duration}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </details>
              );
            })}
          </div>
        </aside>
      </main>
    </div>
  );
}
