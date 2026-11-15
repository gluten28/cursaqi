import React, { useState } from "react";
import { Search, Heart, Share2, Play, Clock, Users } from "lucide-react";
import { Course, Category, CourseVideo } from "../types";

interface CoursesCatalogViewProps {
  courses: Course[];
  categories: Category[];
  videos: CourseVideo[];
  onViewCourseDetails: (course: Course) => void;
  favorites: string[];
  onToggleWishlist: (courseId: string) => void;
  onShareCourse?: (course: Course) => void;
}

export default function CoursesCatalogView({
  courses,
  categories,
  videos,
  onViewCourseDetails,
  favorites,
  onToggleWishlist,
  onShareCourse,
}: CoursesCatalogViewProps) {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [priceFilter, setPriceFilter] = useState<"all" | "free" | "paid">("all");

  const getCourseVideoStats = (courseId: string, lessonsCount: number) => {
    const courseVids = videos.filter((v) => v.courseId === courseId);
    if (courseVids.length === 0) {
      const estimatedMinutes = lessonsCount * 18;
      const h = Math.floor(estimatedMinutes / 60);
      const m = estimatedMinutes % 60;
      return {
        durationText: h > 0 ? `${h}h ${m}m` : `${m} min`,
        modulesCount: lessonsCount || 8,
      };
    }

    let totalSeconds = 0;
    courseVids.forEach((v) => {
      const parts = v.duration.split(":").map(Number);
      if (parts.length === 3) {
        totalSeconds += parts[0] * 3600 + parts[1] * 60 + parts[2];
      } else if (parts.length === 2) {
        totalSeconds += parts[0] * 60 + parts[1];
      } else if (parts.length === 1 && !isNaN(parts[0])) {
        totalSeconds += parts[0] * 60;
      }
    });

    const totalMinutes = Math.floor(totalSeconds / 60) || lessonsCount * 12;
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;

    return {
      durationText: h > 0 ? `${h}h ${m}m` : `${totalMinutes} min`,
      modulesCount: courseVids.length,
    };
  };

  const filteredCourses = courses.filter((c) => {
    const matchesCategory = activeCategory ? c.category === activeCategory : true;
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch = query
      ? c.title.toLowerCase().includes(query) ||
        c.instructorName.toLowerCase().includes(query) ||
        c.tag.toLowerCase().includes(query) ||
        c.description.toLowerCase().includes(query)
      : true;

    let matchesPrice = true;
    if (priceFilter === "free") {
      matchesPrice = c.price === 0;
    } else if (priceFilter === "paid") {
      matchesPrice = c.price > 0;
    }

    return matchesCategory && matchesSearch && matchesPrice;
  });

  return (
    <div
      className="w-full bg-[#f8fafc] font-sans min-h-screen py-6 sm:py-8 px-4 md:px-8"
      id="catalog-view"
    >
      <div className="w-full max-w-7xl mx-auto space-y-6" id="catalog-wrapper">
        {/* Header Banner */}
        <div
          className="bg-[#0a2540] text-white border border-slate-800 p-6 sm:p-8 rounded-2xl text-left flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
          id="catalog-header-block"
        >
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display font-bold text-2xl md:text-3xl text-white tracking-tight">
              Catálogo de Cursos
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 font-sans leading-relaxed">
              Explore os cursos práticos de Informática, Redes e Programação lecionados pelo Formador Aldo Valige.
            </p>
          </div>

          <div
            className="bg-[#103459] border border-slate-700 px-5 py-3.5 rounded-xl text-center self-stretch md:self-auto flex flex-col justify-center shrink-0"
            id="catalog-counter-card"
          >
            <span className="text-[11px] font-medium text-slate-300">
              Cursos disponíveis
            </span>
            <span className="text-2xl font-display font-bold text-white block mt-0.5">
              {filteredCourses.length}
            </span>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div
          className="bg-white border border-slate-200 p-5 sm:p-6 rounded-2xl flex flex-col gap-5 text-left shadow-2xs"
          id="catalog-toolbar"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end" id="catalog-fields-row">
            <div className="md:col-span-6 space-y-1.5" id="catalog-search-col">
              <label
                htmlFor="catalog-search-field"
                className="text-xs font-semibold text-[#0a2540] block"
              >
                Pesquisar curso
              </label>
              <div className="relative">
                <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Procurar por tema (ex.: Redes, Excel, Programação)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-[#f8fafc] border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:border-[#0a2540]"
                  id="catalog-search-field"
                />
              </div>
            </div>

            <div className="md:col-span-3 space-y-1.5" id="catalog-price-filter-col">
              <label
                htmlFor="catalog-price-select"
                className="text-xs font-semibold text-[#0a2540] block"
              >
                Tipo de acesso
              </label>
              <select
                value={priceFilter}
                onChange={(e: any) => setPriceFilter(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#f8fafc] border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:bg-white focus:outline-hidden focus:border-[#0a2540] cursor-pointer"
                id="catalog-price-select"
              >
                <option value="all">Todos os Cursos</option>
                <option value="free">Cursos Gratuitos</option>
                <option value="paid">Cursos Completos</option>
              </select>
            </div>

            <div className="md:col-span-3 flex justify-end" id="catalog-clear-action-col">
              {(activeCategory || searchQuery || priceFilter !== "all") && (
                <button
                  onClick={() => {
                    setActiveCategory(null);
                    setSearchQuery("");
                    setPriceFilter("all");
                  }}
                  className="w-full py-2.5 px-4 bg-[#0a2540] hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                  id="catalog-reset-filters"
                >
                  Limpar Filtros
                </button>
              )}
            </div>
          </div>

          {/* Categories Filter Bar */}
          <div className="border-t border-slate-100 pt-4" id="catalog-categories-bar">
            <div className="flex flex-wrap gap-2" id="catalog-categories-list">
              <button
                onClick={() => setActiveCategory(null)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer border ${
                  activeCategory === null
                    ? "bg-[#0a2540] text-white border-[#0a2540]"
                    : "bg-[#f8fafc] text-slate-700 border-slate-200 hover:border-[#0a2540]"
                }`}
              >
                Todas as Áreas
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer border ${
                    activeCategory === cat.id
                      ? "bg-[#0d9488] text-white border-[#0d9488]"
                      : "bg-[#f8fafc] text-slate-700 border-slate-200 hover:border-[#0a2540]"
                  }`}
                >
                  {cat.name} ({cat.count})
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Course Catalog Grid */}
        {filteredCourses.length === 0 ? (
          <div
            className="bg-white border border-slate-200 p-10 text-center rounded-2xl space-y-3"
            id="catalog-empty"
          >
            <h3 className="font-display font-bold text-[#0a2540] text-lg">
              Nenhum curso encontrado
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
              Experimente alterar os termos de pesquisa ou limpar os filtros para ver todo o catálogo.
            </p>
            <button
              onClick={() => {
                setActiveCategory(null);
                setSearchQuery("");
                setPriceFilter("all");
              }}
              className="mt-2 px-5 py-2.5 bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
            >
              Ver Todos os Cursos
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" id="catalog-grid">
            {filteredCourses.map((c) => {
              const { durationText, modulesCount } = getCourseVideoStats(c.id, c.lessonsCount);
              const isFav = favorites.includes(c.id);

              return (
                <div
                  key={c.id}
                  className="bg-white border border-slate-200 rounded-2xl hover:border-slate-300 hover:shadow-md transition-all flex flex-col justify-between shadow-2xs text-left relative overflow-hidden"
                  id={`catalog-card-${c.id}`}
                >
                  {/* Top Image & Action Controls */}
                  <div
                    onClick={() => onViewCourseDetails(c)}
                    className="w-full aspect-video bg-[#0a2540] relative overflow-hidden cursor-pointer border-b border-slate-200"
                  >
                    <img
                      src={c.image}
                      alt={c.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />

                    <div className="absolute top-3 left-3 z-10">
                      <span className="text-[11px] font-semibold px-3 py-1 rounded-lg bg-[#0a2540] text-white">
                        {c.tag || c.category}
                      </span>
                    </div>

                    <div
                      className="absolute top-3 right-3 z-10 flex items-center gap-1.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {onShareCourse && (
                        <button
                          type="button"
                          onClick={() => onShareCourse(c)}
                          className="w-8 h-8 rounded-lg bg-white hover:bg-[#0a2540] text-[#0a2540] hover:text-white border border-slate-200 flex items-center justify-center cursor-pointer transition-colors shadow-xs"
                          title="Partilhar este curso"
                        >
                          <Share2 className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onToggleWishlist(c.id)}
                        className={`w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer transition-colors shadow-xs ${
                          isFav
                            ? "bg-rose-600 text-white border-rose-600"
                            : "bg-white hover:bg-slate-100 text-slate-700 border-slate-200"
                        }`}
                        title={isFav ? "Remover dos guardados" : "Guardar curso"}
                      >
                        <Heart className={`h-4 w-4 ${isFav ? "fill-current" : ""}`} />
                      </button>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <h3
                        onClick={() => onViewCourseDetails(c)}
                        className="font-display font-bold text-base text-[#0a2540] tracking-tight hover:text-[#0d9488] transition-colors line-clamp-2 min-h-[2.75rem] cursor-pointer"
                      >
                        {c.title}
                      </h3>

                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed font-sans">
                        {c.description}
                      </p>
                    </div>

                    {/* Metadata */}
                    <div className="flex items-center gap-4 text-xs text-slate-600 pt-1">
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <Play className="h-3.5 w-3.5 text-[#0d9488] fill-current" />
                        {modulesCount} aulas
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <Clock className="h-3.5 w-3.5 text-[#0d9488]" />
                        {durationText}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <Users className="h-3.5 w-3.5 text-[#0d9488]" />
                        {c.enrolledStudentsCount}
                      </span>
                    </div>

                    <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                      <span
                        className={`text-sm font-bold ${
                          c.price === 0 ? "text-emerald-700" : "text-[#0a2540]"
                        }`}
                      >
                        {c.price === 0
                          ? "Gratuito"
                          : `${c.price.toLocaleString("pt-PT")} MT`}
                      </span>

                      <button
                        onClick={() => onViewCourseDetails(c)}
                        className="bg-[#0a2540] hover:bg-[#0d9488] text-white rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer text-center font-sans"
                        id={`btn-details-${c.id}`}
                      >
                        {c.price === 0 ? "Começar Grátis" : "Ver Curso"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
