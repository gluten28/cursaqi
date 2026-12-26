import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FolderPlus,
  Image as ImageIcon,
  Link2,
  Pencil,
  PlayCircle,
  Plus,
  Save,
  Search,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import { AdminLayout } from '../components/AdminLayout';
import { SafeImage } from '../components/SafeImage';
import { formatMT, useApp } from '../context/AppContext';
import { Link } from '../lib/router';
import { SITE_CONFIG } from '../lib/supabase';
import type { CourseCategory, CourseStatus } from '../types';

export function AdminContentPage() {
  const {
    courses,
    categories,
    user,
    addCategory,
    removeCategory,
    addCourse,
    updateCourse,
    updateLesson,
    addLesson,
    deleteLesson,
    reorderModules,
    notify,
  } = useApp();

  const [newCategoryName, setNewCategoryName] = useState('');

  const [filterQuery, setFilterQuery] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState<string>(courses[0]?.id ?? '');
  const selectedCourse = courses.find((c) => c.id === selectedCourseId) ?? courses[0];

  // Course editor form state
  const [courseTitle, setCourseTitle] = useState(selectedCourse?.title ?? '');
  const [courseCategory, setCourseCategory] = useState<CourseCategory>(
    selectedCourse?.category ?? categories[0] ?? 'Geral'
  );
  const [coursePrice, setCoursePrice] = useState(String(selectedCourse?.price ?? 0));
  const [courseStatus, setCourseStatus] = useState<CourseStatus>(
    selectedCourse?.status ?? 'Rascunho'
  );
  const [courseImagekitUrl, setCourseImagekitUrl] = useState(
    selectedCourse?.imagekitUrl ?? ''
  );

  // Lesson editor state
  const allLessons = useMemo(
    () =>
      selectedCourse
        ? selectedCourse.modules.flatMap((mod) =>
            mod.lessons.map((les) => ({ moduleId: mod.id, moduleTitle: mod.title, lesson: les }))
          )
        : [],
    [selectedCourse]
  );

  const defaultLessonEntry = allLessons[0];
  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    defaultLessonEntry?.lesson.id ?? ''
  );

  const activeLessonEntry =
    allLessons.find((e) => e.lesson.id === selectedLessonId) ?? defaultLessonEntry;

  const [lessonTitle, setLessonTitle] = useState(activeLessonEntry?.lesson.title ?? '');
  const [lessonModuleId, setLessonModuleId] = useState(activeLessonEntry?.moduleId ?? '');
  const [lessonWistiaUrl, setLessonWistiaUrl] = useState(activeLessonEntry?.lesson.wistiaUrl ?? '');
  const [lessonImagekitUrl, setLessonImagekitUrl] = useState(
    activeLessonEntry?.lesson.imagekitUrl ?? ''
  );
  const [lessonIsPreview, setLessonIsPreview] = useState(
    Boolean(activeLessonEntry?.lesson.isPreview)
  );
  const [lessonReleaseDate, setLessonReleaseDate] = useState(
    activeLessonEntry?.lesson.releaseDate ?? ''
  );

  // Modals
  const [newCourseOpen, setNewCourseOpen] = useState(false);
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseCategory, setNewCourseCategory] = useState<CourseCategory>(
    categories[0] ?? 'Desenvolvimento Web'
  );
  const [newCoursePrice, setNewCoursePrice] = useState('1900');

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (addCategory(newCategoryName)) {
      setNewCategoryName('');
    }
  };

  useEffect(() => {
    if (!selectedCourse) return;
    setCourseTitle(selectedCourse.title);
    setCourseCategory(selectedCourse.category);
    setCoursePrice(String(selectedCourse.price));
    setCourseStatus(selectedCourse.status);
    setCourseImagekitUrl(selectedCourse.imagekitUrl);
    const nextDefault = selectedCourse.modules[0]?.lessons[0];
    setSelectedLessonId(nextDefault?.id ?? '');
  }, [selectedCourse?.id]);

  useEffect(() => {
    if (!activeLessonEntry) return;
    setLessonTitle(activeLessonEntry.lesson.title);
    setLessonModuleId(activeLessonEntry.moduleId);
    setLessonWistiaUrl(activeLessonEntry.lesson.wistiaUrl);
    setLessonImagekitUrl(activeLessonEntry.lesson.imagekitUrl);
    setLessonIsPreview(Boolean(activeLessonEntry.lesson.isPreview));
    setLessonReleaseDate(activeLessonEntry.lesson.releaseDate ?? '');
  }, [activeLessonEntry?.lesson.id]);

  const filteredCourses = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q)
    );
  }, [courses, filterQuery]);

  const publishedCount = courses.filter((c) => c.status === 'Publicado').length;
  const draftCount = courses.filter((c) => c.status === 'Rascunho').length;
  const totalVideos = courses.reduce(
    (sum, c) => sum + c.modules.reduce((ms, m) => ms + m.lessons.length, 0),
    0
  );

  const handleSaveAll = () => {
    const parsedPrice = Math.max(0, Number(coursePrice.replace(/\D/g, '')) || 0);
    updateCourse(selectedCourse.id, {
      title: courseTitle.trim() || selectedCourse.title,
      category: courseCategory,
      price: parsedPrice,
      status: courseStatus,
      imagekitUrl: courseImagekitUrl.trim() || selectedCourse.imagekitUrl,
    });
    if (activeLessonEntry) {
      updateLesson(selectedCourse.id, activeLessonEntry.moduleId, activeLessonEntry.lesson.id, {
        title: lessonTitle.trim() || activeLessonEntry.lesson.title,
        wistiaUrl: lessonWistiaUrl.trim() || activeLessonEntry.lesson.wistiaUrl,
        imagekitUrl: lessonImagekitUrl.trim() || activeLessonEntry.lesson.imagekitUrl,
        isPreview: lessonIsPreview,
        releaseDate: lessonReleaseDate.trim() || undefined,
      });
    }
  };

  const handleDiscard = () => {
    setCourseTitle(selectedCourse.title);
    setCourseCategory(selectedCourse.category);
    setCoursePrice(String(selectedCourse.price));
    setCourseStatus(selectedCourse.status);
    setCourseImagekitUrl(selectedCourse.imagekitUrl);
    if (activeLessonEntry) {
      setLessonTitle(activeLessonEntry.lesson.title);
      setLessonWistiaUrl(activeLessonEntry.lesson.wistiaUrl);
      setLessonImagekitUrl(activeLessonEntry.lesson.imagekitUrl);
      setLessonIsPreview(Boolean(activeLessonEntry.lesson.isPreview));
      setLessonReleaseDate(activeLessonEntry.lesson.releaseDate ?? '');
    }
    notify('Alterações não guardadas descartadas.', 'info');
  };

  const handleAddLesson = () => {
    const targetModId = lessonModuleId || selectedCourse.modules[0]?.id;
    if (!targetModId) return;
    const modIndex = selectedCourse.modules.findIndex((m) => m.id === targetModId);
    const mod = selectedCourse.modules[modIndex];
    const nextNum = mod.lessons.length + 1;
    const newId = `les-${Date.now()}`;
    addLesson(selectedCourse.id, targetModId, {
      id: newId,
      title: `${modIndex + 1}.${nextNum} Nova aula prática`,
      duration: '12:00',
      type: 'video',
      wistiaUrl: `https://cursaqi.wistia.com/medias/${Math.random().toString(36).slice(2, 12)}`,
      thumbnailUrl: selectedCourse.imageUrl,
      imagekitUrl: `https://ik.imagekit.io/mdsiwq57o/CursaQI/aulas/aula-${modIndex + 1}-${nextNum}.jpg`,
      summary: 'Descrição inicial da aula. Edite os detalhes na área de gestão.',
      materials: [],
      comments: [],
    });
    setSelectedLessonId(newId);
  };

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseTitle.trim()) return;
    const slug = `${newCourseTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')}-${Date.now().toString().slice(-3)}`;
    const priceNum = Math.max(0, Number(newCoursePrice.replace(/\D/g, '')) || 0);
    const newCourse = {
      id: slug,
      code: `CRS-0${courses.length + 33}`,
      title: newCourseTitle.trim(),
      shortDescription: 'Formação prática desenvolvida pela equipa pedagógica da CursaQI.',
      category: newCourseCategory || categories[0] || 'Geral',
      level: 'Intermediário' as const,
      instructor: user.name || 'Instrutor CursaQI',
      instructorRole: 'Instrutor CursaQI',
      instructorBio: 'Formador na plataforma CursaQI.',
      instructorAvatar: user.avatarUrl || undefined,
      rating: 5,
      reviewCount: 0,
      enrolledCount: 0,
      hours: 10,
      totalDurationLabel: '10h 00m',
      price: priceNum,
      imageUrl: SITE_CONFIG.logoUrl,
      imagekitUrl: SITE_CONFIG.logoUrl,
      status: 'Rascunho' as const,
      bestsellerScore: 80,
      createdAt: new Date().toISOString().slice(0, 10),
      learningOutcomes: ['Aplicar os conceitos essenciais em projetos práticos'],
      includes: ['Certificado de participação na plataforma CursaQI', 'Acesso vitalício'],
      modules: [
        {
          id: `mod-${Date.now()}`,
          title: 'Módulo 1: Introdução',
          durationLabel: '1 aula • 10 min',
          lessons: [
            {
              id: `les-${Date.now()}`,
              title: '1.1 Boas-vindas ao curso',
              duration: '10:00',
              type: 'video' as const,
              wistiaUrl: 'https://cursaqi.wistia.com/medias/intro101',
              thumbnailUrl: SITE_CONFIG.logoUrl,
              imagekitUrl: SITE_CONFIG.logoUrl,
              summary: 'Apresentação do programa e objetivos práticos.',
              materials: [],
              comments: [],
            },
          ],
        },
      ],
    };
    addCourse(newCourse);
    setSelectedCourseId(slug);
    setNewCourseTitle('');
    setNewCourseOpen(false);
    document.getElementById('editor-conteudo')?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToEditor = (id: string) => {
    setSelectedCourseId(id);
    window.setTimeout(() => {
      document.getElementById('editor-conteudo')?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  return (
    <AdminLayout title="Gestão">
      <div className="w-full flex flex-col gap-6 sm:gap-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-ink">
              Conteúdo e Categorias
            </h2>
            <p className="text-sm text-ink-secondary">
              Gerir cursos, categorias, vídeos Wistia e capas ImageKit da CursaQI.
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 border border-border-default bg-surface hover:bg-surface-muted text-ink font-body text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-lg whitespace-nowrap"
            >
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
              <span>Ver Site</span>
            </Link>
            <button
              type="button"
              onClick={() => setNewCourseOpen(true)}
              className="inline-flex items-center justify-center gap-2 bg-accent text-on-accent px-4 py-2 rounded-lg font-body text-xs sm:text-sm font-semibold shadow-sm hover:opacity-90 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Novo Curso</span>
            </button>
          </div>
        </div>

        {/* Resumo de Mídia e Conteúdo */}
        <section id="videos" className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 scroll-mt-24">
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 rounded-md bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Cursos publicados
              </p>
              <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
                {publishedCount}{' '}
                <span className="font-body text-body-sm text-light-on-surface-variant font-normal">
                  • {draftCount} rascunho{draftCount === 1 ? '' : 's'}
                </span>
              </p>
            </div>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 rounded-md bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
              <Video className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Vídeos vinculados (Wistia)
              </p>
              <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
                {totalVideos}
              </p>
            </div>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 rounded-md bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
              <ImageIcon className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Capas CDN (ImageKit)
              </p>
              <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
                {courses.length + totalVideos}
              </p>
            </div>
          </article>
        </section>

        {/* Gestão de Categorias */}
        <section
          id="categorias"
          className="scroll-mt-24 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 shadow-sm flex flex-col gap-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-light-outline-variant pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-md bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                <FolderPlus className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  Categorias
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Crie novas categorias para organizar o catálogo de cursos da CursaQI.
                </p>
              </div>
            </div>

            <form
              onSubmit={handleCreateCategory}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto"
            >
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="Ex.: Marketing Digital"
                aria-label="Nome da nova categoria"
                className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2 font-body text-body-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none sm:w-56"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 bg-light-primary text-light-on-primary px-4 py-2 rounded-md font-body text-label-lg hover:opacity-90 whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Criar Categoria</span>
              </button>
            </form>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {categories.map((cat) => {
              const count = courses.filter((c) => c.category === cat).length;
              return (
                <div
                  key={cat}
                  className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-md border border-light-outline-variant bg-light-surface"
                >
                  <div className="min-w-0">
                    <p className="font-headline text-label-lg text-light-on-surface truncate">
                      {cat}
                    </p>
                    <p className="font-body text-label-sm text-light-on-surface-variant tabular-nums">
                      {count} {count === 1 ? 'curso' : 'cursos'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeCategory(cat)}
                    title={count > 0 ? 'Categoria em uso' : 'Remover categoria'}
                    aria-label={`Remover categoria ${cat}`}
                    className={`p-1.5 rounded-md transition-colors shrink-0 ${
                      count > 0
                        ? 'text-light-outline/50 cursor-not-allowed'
                        : 'text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container/50'
                    }`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Tabela de Cursos */}
        <section id="cursos" className="scroll-mt-24 bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden">
          <div className="p-5 border-b border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Catálogo de Cursos
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Selecione um curso para gerir módulos, links do Wistia e capas do ImageKit.
              </p>
            </div>
            <label className="relative flex items-center">
              <span className="sr-only">Pesquisar curso</span>
              <span
                className="absolute left-3 text-light-outline pointer-events-none"
                aria-hidden="true"
              >
                <Search className="w-4 h-4" />
              </span>
              <input
                type="search"
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                placeholder="Filtrar cursos..."
                className="w-full sm:w-60 rounded-md border border-light-outline-variant bg-light-surface pl-9 pr-3 py-1.5 font-body text-body-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary focus:outline-none"
              />
            </label>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant bg-light-surface font-body text-label-md text-light-on-surface-variant">
                  <th className="py-3 px-5">Curso (Capa ImageKit)</th>
                  <th className="py-3 px-4">Categoria</th>
                  <th className="py-3 px-4">Aulas Wistia</th>
                  <th className="py-3 px-4">Preço</th>
                  <th className="py-3 px-4">Estado</th>
                  <th className="py-3 px-5 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
                {filteredCourses.map((course) => {
                  const lessonCount = course.modules.reduce((acc, m) => acc + m.lessons.length, 0);
                  const selected = course.id === selectedCourse.id;
                  return (
                    <tr
                      key={course.id}
                      className={selected ? 'bg-light-primary-container/40' : 'hover:bg-light-surface'}
                    >
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <SafeImage
                            src={course.imageUrl}
                            alt={course.title}
                            className="w-14 h-9 object-cover rounded-sm border border-light-outline-variant shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-headline text-label-lg text-light-on-surface truncate">
                              {course.title}
                            </p>
                            <p className="font-mono text-label-sm text-light-on-surface-variant truncate">
                              {course.imagekitUrl.replace(/^https?:\/\//, '')}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-light-on-surface-variant whitespace-nowrap">
                        {course.category}
                      </td>
                      <td className="py-3.5 px-4 font-mono tabular-nums text-light-on-surface whitespace-nowrap">
                        {lessonCount} vídeos
                      </td>
                      <td className="py-3.5 px-4 font-mono tabular-nums font-semibold text-light-on-surface whitespace-nowrap">
                        {formatMT(course.price)}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-sm font-body text-label-md ${
                            course.status === 'Publicado'
                              ? 'bg-accent-subtle text-on-accent-subtle'
                              : 'bg-warning-container text-on-warning-container'
                          }`}
                        >
                          {course.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => scrollToEditor(course.id)}
                          className="inline-flex items-center gap-1.5 text-light-primary font-body text-label-lg hover:underline"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Gerir</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Editor de Curso e Aulas (Wistia + ImageKit) */}
        <section id="editor-conteudo" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Coluna Esquerda: Metadados do Curso + Capa ImageKit */}
          <div className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-4">
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Detalhes do Curso
              </h2>
              <span className="font-mono text-label-md text-light-primary">
                ID #{selectedCourse.code}
              </span>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-lg text-light-on-surface">Título do curso</span>
              <input
                type="text"
                value={courseTitle}
                onChange={(e) => setCourseTitle(e.target.value)}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-lg text-light-on-surface">Categoria</span>
                <select
                  value={courseCategory}
                  onChange={(e) => setCourseCategory(e.target.value as CourseCategory)}
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-light-on-surface focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary focus:outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-lg text-light-on-surface">Preço (MT)</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={coursePrice}
                  onChange={(e) => setCoursePrice(e.target.value)}
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-mono text-body-md text-light-on-surface tabular-nums focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary focus:outline-none"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-lg text-light-on-surface">Estado</span>
              <select
                value={courseStatus}
                onChange={(e) => setCourseStatus(e.target.value as CourseStatus)}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-light-on-surface focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary focus:outline-none"
              >
                <option value="Publicado">Publicado</option>
                <option value="Rascunho">Rascunho</option>
              </select>
            </label>

            {/* Link da Imagem de Capa do Curso (ImageKit) */}
            <div id="capas" className="scroll-mt-24 flex flex-col gap-2.5 pt-2 border-t border-light-outline-variant">
              <label className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-body text-label-lg text-light-on-surface">
                    Capa do curso (Link ImageKit)
                  </span>
                  <span className="inline-flex items-center gap-1 font-body text-label-md text-light-secondary">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>CDN ativo</span>
                  </span>
                </div>
                <div className="relative flex items-center">
                  <span
                    className="absolute left-3 text-light-outline pointer-events-none"
                    aria-hidden="true"
                  >
                    <ImageIcon className="w-4 h-4" />
                  </span>
                  <input
                    type="url"
                    value={courseImagekitUrl}
                    onChange={(e) => setCourseImagekitUrl(e.target.value)}
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface pl-9 pr-3 py-2 font-mono text-body-sm text-light-on-surface focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary focus:outline-none"
                  />
                </div>
              </label>

              <div className="rounded-md border border-light-outline-variant bg-light-surface p-2">
                <SafeImage
                  src={selectedCourse.imageUrl}
                  alt={`Pré-visualização da capa ${selectedCourse.title}`}
                  className="w-full aspect-video object-cover rounded-sm"
                />
                <p className="font-body text-label-sm text-light-on-surface-variant mt-2 px-1">
                  Prévia da capa do curso • 1280×720 px
                </p>
              </div>
            </div>
          </div>

          {/* Coluna Direita: Editor de Módulos e Aulas (Wistia + ImageKit) */}
          <div className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant pb-4">
              <div>
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  Módulos e Aulas (Wistia + ImageKit)
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Adicione os links de vídeo do Wistia e a capa individual de cada aula via ImageKit.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddLesson}
                className="inline-flex items-center gap-1.5 bg-light-primary text-light-on-primary px-3.5 py-2 rounded-md font-body text-label-lg hover:opacity-90 whitespace-nowrap"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Adicionar aula</span>
              </button>
            </div>

            {/* Reordenar Módulos */}
            <div className="bg-light-surface border border-light-outline-variant rounded-md p-3.5 flex flex-col gap-2">
              <span className="font-headline text-label-md text-light-on-surface">
                Ordem dos Módulos
              </span>
              <div className="flex flex-col gap-1.5">
                {selectedCourse.modules.map((mod, idx) => (
                  <div
                    key={mod.id}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant"
                  >
                    <span className="font-body text-body-sm text-light-on-surface truncate">
                      {idx + 1}. {mod.title}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        aria-label={`Mover ${mod.title} para cima`}
                        onClick={() => reorderModules(selectedCourse.id, idx, 'up')}
                        className="p-1 rounded-sm border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === selectedCourse.modules.length - 1}
                        aria-label={`Mover ${mod.title} para baixo`}
                        onClick={() => reorderModules(selectedCourse.id, idx, 'down')}
                        className="p-1 rounded-sm border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Lista compacta de aulas */}
            <div className="flex flex-col gap-2 max-h-60 overflow-y-auto pr-1">
              {allLessons.map(({ moduleId, lesson }) => {
                const active = lesson.id === activeLessonEntry?.lesson.id;
                return (
                  <div
                    key={lesson.id}
                    className={`flex items-center justify-between gap-3 px-4 py-3 rounded-md border transition-colors ${
                      active
                        ? 'border-light-primary bg-light-primary-container'
                        : 'border-light-outline-variant bg-light-surface hover:bg-light-surface-container-low'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <SafeImage
                        src={lesson.thumbnailUrl}
                        alt={lesson.title}
                        className="w-12 h-8 object-cover rounded-sm border border-light-outline-variant shrink-0"
                      />
                      <div className="min-w-0">
                        <p
                          className={`font-headline text-label-lg truncate ${
                            active ? 'text-light-on-primary-container' : 'text-light-on-surface'
                          }`}
                        >
                          {lesson.title}
                        </p>
                        <p
                          className={`font-mono text-label-sm truncate ${
                            active
                              ? 'text-light-on-primary-container/80'
                              : 'text-light-on-surface-variant'
                          }`}
                        >
                          {lesson.wistiaUrl.replace(/^https?:\/\//, '')} • {lesson.duration}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {active ? (
                        <span className="font-body text-label-md text-light-primary">
                          Em edição
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setSelectedLessonId(lesson.id)}
                          className="font-body text-label-md text-light-on-surface-variant hover:text-light-primary"
                        >
                          Editar
                        </button>
                      )}
                      {allLessons.length > 1 && (
                        <button
                          type="button"
                          aria-label={`Remover aula ${lesson.title}`}
                          title="Remover aula"
                          onClick={() => deleteLesson(selectedCourse.id, moduleId, lesson.id)}
                          className="p-1 rounded-sm text-light-on-surface-variant hover:text-danger hover:bg-light-error-container/50 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Formulário da Aula Selecionada */}
            {activeLessonEntry && (
              <div className="border-t border-light-outline-variant pt-5 flex flex-col gap-4">
                <h3 className="font-headline text-title-md text-light-on-surface">
                  Editar {activeLessonEntry.lesson.title.split(' ')[0]}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <label className="sm:col-span-2 flex flex-col gap-1.5">
                    <span className="font-body text-label-lg text-light-on-surface">
                      Título da aula
                    </span>
                    <input
                      type="text"
                      value={lessonTitle}
                      onChange={(e) => setLessonTitle(e.target.value)}
                      className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-body text-label-lg text-light-on-surface">Módulo</span>
                    <select
                      value={lessonModuleId}
                      onChange={(e) => setLessonModuleId(e.target.value)}
                      className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-light-on-surface focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary focus:outline-none"
                    >
                      {selectedCourse.modules.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.title}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-body text-label-lg text-light-on-surface">
                      Link do vídeo (Wistia)
                    </span>
                    <span className="inline-flex items-center gap-1 font-body text-label-md text-light-secondary">
                      <PlayCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Wistia conectado • {activeLessonEntry.lesson.duration}</span>
                    </span>
                  </div>
                  <div className="relative flex items-center">
                    <span
                      className="absolute left-3 text-light-outline pointer-events-none"
                      aria-hidden="true"
                    >
                      <Video className="w-4 h-4" />
                    </span>
                    <input
                      type="url"
                      value={lessonWistiaUrl}
                      onChange={(e) => setLessonWistiaUrl(e.target.value)}
                      className="w-full rounded-md border border-light-outline-variant bg-light-surface pl-9 pr-3 py-2 font-mono text-body-sm text-light-on-surface focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary focus:outline-none"
                    />
                  </div>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Cole o URL da mídia ou o ID do vídeo no Wistia para incorporação automática no
                    player.
                  </span>
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                  <label className="sm:col-span-8 flex flex-col gap-1.5">
                    <span className="font-body text-label-lg text-light-on-surface">
                      Capa do vídeo (Link ImageKit)
                    </span>
                    <div className="relative flex items-center">
                      <span
                        className="absolute left-3 text-light-outline pointer-events-none"
                        aria-hidden="true"
                      >
                        <Link2 className="w-4 h-4" />
                      </span>
                      <input
                        type="url"
                        value={lessonImagekitUrl}
                        onChange={(e) => setLessonImagekitUrl(e.target.value)}
                        className="w-full rounded-md border border-light-outline-variant bg-light-surface pl-9 pr-3 py-2 font-mono text-body-sm text-light-on-surface focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary focus:outline-none"
                      />
                    </div>
                  </label>

                  <div className="sm:col-span-4 rounded-md border border-light-outline-variant bg-light-surface p-1.5">
                    <SafeImage
                      src={activeLessonEntry.lesson.thumbnailUrl}
                      alt="Prévia da capa da aula"
                      className="w-full aspect-video object-cover rounded-sm"
                    />
                  </div>
                </div>

                {/* Prévia gratuita + Agendamento drip */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-light-outline-variant">
                  <label className="flex items-center gap-2.5 px-3 py-2.5 rounded-md border border-light-outline-variant bg-light-surface cursor-pointer">
                    <input
                      type="checkbox"
                      checked={lessonIsPreview}
                      onChange={(e) => setLessonIsPreview(e.target.checked)}
                      className="rounded-sm border-light-outline-variant text-light-primary focus:ring-light-primary"
                    />
                    <span className="font-body text-body-sm text-light-on-surface">
                      Aula demonstrativa gratuita
                    </span>
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="inline-flex items-center gap-1.5 font-body text-label-sm text-light-on-surface-variant">
                      <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Data de lançamento (drip)</span>
                    </span>
                    <input
                      type="date"
                      value={lessonReleaseDate}
                      onChange={(e) => setLessonReleaseDate(e.target.value)}
                      className="w-full rounded-md border border-light-outline-variant bg-light-surface px-3 py-1.5 font-mono text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-light-outline-variant">
                  <button
                    type="button"
                    onClick={handleDiscard}
                    className="px-4 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-label-lg hover:bg-light-surface-container-low"
                  >
                    Descartar
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveAll}
                    className="inline-flex items-center justify-center gap-2 bg-accent text-on-accent px-5 py-2 rounded-md font-body text-label-lg shadow-sm hover:opacity-90"
                  >
                    <Save className="w-4 h-4" aria-hidden="true" />
                    <span>Salvar alterações</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Modal Novo Curso */}
      {newCourseOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Criar novo curso"
          className="fixed inset-0 z-50 bg-light-on-surface/70 flex items-center justify-center p-4"
          onClick={() => setNewCourseOpen(false)}
        >
          <form
            onSubmit={handleCreateCourse}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-light-surface-container-lowest rounded-md border border-light-outline-variant shadow-lg p-6 flex flex-col gap-5"
          >
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h3 className="font-headline text-title-lg text-light-on-surface">Novo Curso</h3>
              <button
                type="button"
                aria-label="Fechar"
                onClick={() => setNewCourseOpen(false)}
                className="w-8 h-8 rounded-md flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-lg text-light-on-surface">Título</span>
              <input
                type="text"
                required
                value={newCourseTitle}
                onChange={(e) => setNewCourseTitle(e.target.value)}
                placeholder="Ex.: Next.js na Prática"
                className="w-full rounded-md border border-light-outline-variant px-3.5 py-2 font-body text-body-md focus:border-light-primary focus:outline-none"
              />
            </label>
            <div className="grid grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-lg text-light-on-surface">Categoria</span>
                <select
                  value={newCourseCategory}
                  onChange={(e) => setNewCourseCategory(e.target.value as CourseCategory)}
                  className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-sm focus:border-light-primary focus:outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-lg text-light-on-surface">Preço (MT)</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={newCoursePrice}
                  onChange={(e) => setNewCoursePrice(e.target.value)}
                  className="w-full rounded-md border border-light-outline-variant px-3.5 py-2 font-mono text-body-md tabular-nums focus:border-light-primary focus:outline-none"
                />
              </label>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setNewCourseOpen(false)}
                className="px-4 py-2 rounded-md border border-light-outline-variant text-light-on-surface font-body text-label-lg hover:bg-light-surface-container-low"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="bg-accent text-on-accent px-5 py-2 rounded-md font-body text-label-lg hover:opacity-90"
              >
                Criar Curso
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminLayout>
  );
}
