import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Clock, Layers, SlidersHorizontal, Star, X } from 'lucide-react';
import { CourseCard } from '../components/CourseCard';
import { PublicLayout } from '../components/PublicLayout';
import { formatMT, useApp } from '../context/AppContext';
import { useRouter } from '../lib/router';
import type { CourseCategory, CourseLevel } from '../types';

const ALL_LEVELS: CourseLevel[] = ['Iniciante', 'Intermediário', 'Avançado'];

type PriceFilter = 'all' | 'free' | 'paid';
type DurationFilter = 'short' | 'medium' | 'long';
type SortOption = 'bestsellers' | 'recent' | 'rating';

export function CatalogPage() {
  const { courses, categories, bundles } = useApp();
  const { search, navigate } = useRouter();

  const [selectedCategories, setSelectedCategories] = useState<CourseCategory[]>([]);
  const [selectedLevels, setSelectedLevels] = useState<CourseLevel[]>([]);
  const [priceFilter, setPriceFilter] = useState<PriceFilter>('all');
  const [selectedDurations, setSelectedDurations] = useState<DurationFilter[]>([]);
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState<SortOption>('bestsellers');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(search);
    const q = params.get('q') ?? '';
    const cat = params.get('cat') as CourseCategory | null;
    if (q) setSearchQuery(q);
    if (cat && categories.includes(cat)) {
      setSelectedCategories([cat]);
    }
    setCurrentPage(1);
  }, [search, categories]);

  const toggleCategory = (cat: CourseCategory) => {
    setCurrentPage(1);
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const toggleLevel = (lvl: CourseLevel) => {
    setCurrentPage(1);
    setSelectedLevels((prev) =>
      prev.includes(lvl) ? prev.filter((l) => l !== lvl) : [...prev, lvl]
    );
  };

  const toggleDuration = (dur: DurationFilter) => {
    setCurrentPage(1);
    setSelectedDurations((prev) =>
      prev.includes(dur) ? prev.filter((d) => d !== dur) : [...prev, dur]
    );
  };

  const clearFilters = () => {
    setSelectedCategories([]);
    setSelectedLevels([]);
    setPriceFilter('all');
    setSelectedDurations([]);
    setMinRating(0);
    setSearchQuery('');
    setCurrentPage(1);
  };

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = courses.filter((course) => {
      if (q) {
        const match =
          course.title.toLowerCase().includes(q) ||
          course.instructor.toLowerCase().includes(q) ||
          course.category.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (selectedCategories.length > 0 && !selectedCategories.includes(course.category)) {
        return false;
      }
      if (selectedLevels.length > 0 && !selectedLevels.includes(course.level)) {
        return false;
      }
      if (priceFilter === 'free' && course.price !== 0) return false;
      if (priceFilter === 'paid' && course.price === 0) return false;
      if (selectedDurations.length > 0) {
        const matchesDuration = selectedDurations.some((d) => {
          if (d === 'short') return course.hours <= 5;
          if (d === 'medium') return course.hours > 5 && course.hours <= 15;
          return course.hours > 15;
        });
        if (!matchesDuration) return false;
      }
      if (minRating > 0 && course.rating < minRating) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'recent') return b.createdAt.localeCompare(a.createdAt);
      if (sortBy === 'rating') return b.rating - a.rating || b.reviewCount - a.reviewCount;
      return b.bestsellerScore - a.bestsellerScore;
    });
  }, [
    courses,
    searchQuery,
    selectedCategories,
    selectedLevels,
    priceFilter,
    selectedDurations,
    minRating,
    sortBy,
  ]);

  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(filteredCourses.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedCourses = filteredCourses.slice((safePage - 1) * pageSize, safePage * pageSize);

  const activeFilterCount =
    selectedCategories.length +
    selectedLevels.length +
    selectedDurations.length +
    (priceFilter !== 'all' ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0);

  return (
    <PublicLayout>
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8">
          <div className="flex flex-col gap-1.5">
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              Explorar Cursos
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Filtre por área, nível e formato para encontrar a formação ideal.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="lg:hidden inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-label-lg hover:bg-light-surface-container-low whitespace-nowrap self-start sm:self-auto"
          >
            <SlidersHorizontal className="w-4 h-4 text-light-primary" />
            <span>{mobileFiltersOpen ? 'Fechar Filtros' : 'Filtros'}</span>
            {activeFilterCount > 0 && (
              <span className="bg-light-primary text-white text-[11px] font-bold rounded-full w-5 h-5 inline-flex items-center justify-center tabular-nums">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Pacotes Promocionais (Bundles) */}
        {bundles.length > 0 && (
          <section className="mb-8 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-light-primary" aria-hidden="true" />
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  Pacotes Promocionais
                </h2>
              </div>
              <span className="font-body text-label-sm text-light-on-surface-variant">
                Ofertas por tempo limitado em MT / MZN
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
              {bundles.map((bundle) => {
                const includedCourses = bundle.courseIds
                  .map((id) => courses.find((c) => c.id === id))
                  .filter((c): c is NonNullable<typeof c> => Boolean(c));
                const savings = Math.max(0, bundle.originalPrice - bundle.price);
                const firstCourseId = includedCourses[0]?.id ?? courses[0]?.id;
                return (
                  <article
                    key={bundle.id}
                    className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-headline text-title-md text-light-on-surface">
                          {bundle.title}
                        </h3>
                        <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                          {bundle.subtitle}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-warning-container text-on-warning-container font-body text-label-sm font-semibold whitespace-nowrap shrink-0">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{bundle.endsInLabel}</span>
                      </span>
                    </div>
                    <ul className="flex flex-wrap gap-2 text-xs text-light-on-surface">
                      {includedCourses.map((c) => (
                        <li
                          key={c.id}
                          className="px-2.5 py-1 rounded-sm bg-light-surface border border-light-outline-variant font-medium"
                        >
                          {c.title}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-auto pt-3 border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="flex items-baseline gap-2">
                          <span className="font-headline text-title-lg text-light-on-surface tabular-nums">
                            {formatMT(bundle.price)}
                          </span>
                          <span className="font-mono text-body-sm text-light-outline line-through tabular-nums">
                            {formatMT(bundle.originalPrice)}
                          </span>
                        </div>
                        <p className="font-body text-label-sm text-light-secondary font-semibold tabular-nums">
                          Poupa {formatMT(savings)} MZN
                        </p>
                      </div>
                      {firstCourseId && (
                        <button
                          type="button"
                          onClick={() => navigate(`/checkout/${firstCourseId}`)}
                          className="bg-accent text-on-accent px-4 py-2 rounded-md font-body text-label-lg hover:opacity-90 whitespace-nowrap"
                        >
                          Aproveitar pacote
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sidebar de filtros (colapsável no celular/tablet) */}
          <aside
            className={`${
              mobileFiltersOpen ? 'block' : 'hidden'
            } lg:block lg:col-span-3 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 shadow-sm`}
          >
            <div className="flex items-center justify-between pb-4 border-b border-light-outline-variant">
              <h2 className="font-headline text-title-md text-light-on-surface flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-light-primary" aria-hidden="true" />
                <span>Filtros</span>
              </h2>
              <button
                type="button"
                onClick={clearFilters}
                className="font-body text-body-sm text-light-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm"
              >
                Limpar
              </button>
            </div>

            <div className="divide-y divide-light-outline-variant">
              {/* Busca local */}
              <div className="py-4 flex flex-col gap-2">
                <label className="font-headline text-label-lg text-light-on-surface" htmlFor="catalog-search">
                  Palavra-chave
                </label>
                <input
                  id="catalog-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Ex.: React, Python, SQL"
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                />
              </div>

              {/* Categoria */}
              <div className="py-4 flex flex-col gap-2.5">
                <h3 className="font-headline text-label-lg text-light-on-surface">Categoria</h3>
                {categories.map((cat) => (
                  <label key={cat} className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedCategories.includes(cat)}
                      onChange={() => toggleCategory(cat)}
                      className="rounded-sm border-light-outline-variant text-light-primary focus:ring-light-primary"
                    />
                    <span className="font-body text-body-sm text-light-on-surface">{cat}</span>
                  </label>
                ))}
              </div>

              {/* Nível */}
              <div className="py-4 flex flex-col gap-2.5">
                <h3 className="font-headline text-label-lg text-light-on-surface">Nível</h3>
                {ALL_LEVELS.map((lvl) => (
                  <label key={lvl} className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedLevels.includes(lvl)}
                      onChange={() => toggleLevel(lvl)}
                      className="rounded-sm border-light-outline-variant text-light-primary focus:ring-light-primary"
                    />
                    <span className="font-body text-body-sm text-light-on-surface">{lvl}</span>
                  </label>
                ))}
              </div>

              {/* Preço */}
              <div className="py-4 flex flex-col gap-2.5">
                <h3 className="font-headline text-label-lg text-light-on-surface">Preço</h3>
                {(
                  [
                    { value: 'all', label: 'Todos' },
                    { value: 'free', label: 'Gratuito' },
                    { value: 'paid', label: 'Pago' },
                  ] as const
                ).map((option) => (
                  <label key={option.value} className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="radio"
                      name="price"
                      checked={priceFilter === option.value}
                      onChange={() => {
                        setPriceFilter(option.value);
                        setCurrentPage(1);
                      }}
                      className="border-light-outline-variant text-light-primary focus:ring-light-primary"
                    />
                    <span className="font-body text-body-sm text-light-on-surface">
                      {option.label}
                    </span>
                  </label>
                ))}
              </div>

              {/* Duração */}
              <div className="py-4 flex flex-col gap-2.5">
                <h3 className="font-headline text-label-lg text-light-on-surface">Duração</h3>
                {(
                  [
                    { value: 'short', label: 'Curta (até 5 horas)' },
                    { value: 'medium', label: 'Média (5 a 15 horas)' },
                    { value: 'long', label: 'Completa (+15 horas)' },
                  ] as const
                ).map((dur) => (
                  <label key={dur.value} className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedDurations.includes(dur.value)}
                      onChange={() => toggleDuration(dur.value)}
                      className="rounded-sm border-light-outline-variant text-light-primary focus:ring-light-primary"
                    />
                    <span className="font-body text-body-sm text-light-on-surface">
                      {dur.label}
                    </span>
                  </label>
                ))}
              </div>

              {/* Avaliação */}
              <div className="pt-4 flex flex-col gap-2.5">
                <h3 className="font-headline text-label-lg text-light-on-surface">Avaliação</h3>
                {[
                  { value: 0, label: 'Qualquer avaliação' },
                  { value: 4.5, label: '4,5 ou superior' },
                  { value: 4.0, label: '4,0 ou superior' },
                ].map((opt) => (
                  <label key={opt.value} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="rating"
                      checked={minRating === opt.value}
                      onChange={() => {
                        setMinRating(opt.value);
                        setCurrentPage(1);
                      }}
                      className="border-light-outline-variant text-light-primary focus:ring-light-primary"
                    />
                    {opt.value > 0 && (
                      <Star className="w-3.5 h-3.5 text-warning fill-warning" aria-hidden="true" />
                    )}
                    <span className="font-body text-body-sm text-light-on-surface">{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </aside>

          {/* Conteúdo principal */}
          <div className="lg:col-span-9 flex flex-col gap-6">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                A mostrar{' '}
                <span className="font-semibold text-light-on-surface">
                  {paginatedCourses.length}
                </span>{' '}
                de{' '}
                <span className="font-semibold text-light-on-surface">
                  {filteredCourses.length}
                </span>{' '}
                cursos encontrados
              </p>
              <div className="flex items-center gap-2.5">
                <label
                  htmlFor="sort-select"
                  className="font-body text-body-sm text-light-on-surface-variant shrink-0"
                >
                  Ordenar por:
                </label>
                <select
                  id="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                >
                  <option value="bestsellers">Mais vendidos</option>
                  <option value="recent">Mais recentes</option>
                  <option value="rating">Melhor avaliados</option>
                </select>
              </div>
            </div>

            {activeFilterCount > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {selectedCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleCategory(cat)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-light-primary-container text-light-on-primary-container text-xs font-semibold hover:opacity-85"
                  >
                    <span>{cat}</span>
                    <X className="w-3.5 h-3.5" />
                  </button>
                ))}
                {selectedLevels.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => toggleLevel(lvl)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-light-surface-container text-light-on-surface text-xs font-semibold hover:opacity-85"
                  >
                    <span>{lvl}</span>
                    <X className="w-3.5 h-3.5" />
                  </button>
                ))}
                {priceFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setPriceFilter('all')}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-accent-subtle text-on-accent-subtle text-xs font-semibold hover:opacity-85"
                  >
                    <span>{priceFilter === 'free' ? 'Gratuito' : 'Pago'}</span>
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
                {searchQuery.trim() && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-light-surface-container text-light-on-surface text-xs font-semibold hover:opacity-85"
                  >
                    <span>&ldquo;{searchQuery.trim()}&rdquo;</span>
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs font-semibold text-light-primary hover:underline ml-1"
                >
                  Limpar tudo
                </button>
              </div>
            )}

            {paginatedCourses.length === 0 ? (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-10 text-center flex flex-col items-center gap-3">
                <p className="font-headline text-title-lg text-light-on-surface">
                  Nenhum curso encontrado
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant max-w-md">
                  Tente remover alguns filtros ou pesquisar por outro tema.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-2 px-4 py-2 rounded-md bg-light-primary text-light-on-primary font-body text-label-lg hover:opacity-90"
                >
                  Limpar filtros
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 items-stretch">
                {paginatedCourses.map((course) => (
                  <CourseCard key={course.id} course={course} showHours />
                ))}
              </div>
            )}

            {/* Paginação */}
            <nav aria-label="Paginação do catálogo" className="flex items-center justify-center gap-2 pt-4">
              <button
                type="button"
                disabled={safePage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-label-md hover:bg-light-surface-container-low disabled:text-light-outline disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                <span>Anterior</span>
              </button>
              {Array.from({ length: totalPages }).map((_, idx) => {
                const page = idx + 1;
                const active = page === safePage;
                return (
                  <button
                    key={page}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setCurrentPage(page)}
                    className={`w-9 h-9 rounded-md font-body text-label-lg tabular-nums ${
                      active
                        ? 'bg-light-primary text-light-on-primary'
                        : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
                    }`}
                  >
                    {page}
                  </button>
                );
              })}
              <button
                type="button"
                disabled={safePage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-label-md hover:bg-light-surface-container-low disabled:text-light-outline disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <span>Próxima</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </nav>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
