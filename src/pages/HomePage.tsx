import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  FolderOpen,
  Laptop,
  Search,
  ShieldCheck,
  Smartphone,
  Star,
  Users,
  Wallet,
} from 'lucide-react';
import { CourseCard } from '../components/CourseCard';
import { PublicLayout } from '../components/PublicLayout';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { Link, useRouter } from '../lib/router';
import { SITE_CONFIG } from '../lib/supabase';

export function HomePage() {
  const { courses, categories, platformStats, reviews } = useApp();
  const { navigate } = useRouter();
  const [heroSearch, setHeroSearch] = useState('');
  const featuredCourses = [...courses]
    .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
    .slice(0, 4);
  const heroPreviewUrl = featuredCourses[0]?.imageUrl || SITE_CONFIG.logoUrl;
  const freeSampleCourseId =
    courses.find((c) => c.price === 0)?.id ?? courses[0]?.id ?? '';

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroSearch.trim();
    navigate(q ? `/cursos?q=${encodeURIComponent(q)}` : '/cursos');
  };

  return (
    <PublicLayout fullFooter>
      {/* Hero Section */}
      <section className="bg-light-surface-container-lowest border-b border-light-outline-variant py-12 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 flex flex-col gap-6">
            <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
              Domine as competências digitais que o mercado procura.
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
              Aprenda programação, análise de dados, design e gestão financeira com instrutores
              experientes, projetos práticos e certificado de participação na plataforma CursaQI.
            </p>
            <form
              onSubmit={handleHeroSearch}
              className="flex flex-col sm:flex-row gap-2 max-w-lg"
            >
              <div className="relative flex-1 flex items-center">
                <Search className="w-4 h-4 text-light-outline absolute left-3.5 pointer-events-none" />
                <input
                  type="search"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder="O que deseja aprender hoje?"
                  aria-label="Pesquisar cursos"
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface pl-10 pr-3.5 py-2.5 font-body text-body-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 bg-light-primary hover:bg-primary-hover text-white px-5 py-2.5 rounded-md font-body text-label-lg transition-colors whitespace-nowrap shrink-0"
              >
                <span>Pesquisar</span>
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/cursos"
                className="inline-flex items-center justify-center gap-2 bg-accent text-on-accent px-6 py-3 rounded-md font-body text-label-lg shadow-sm hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary focus-visible:ring-offset-2 transition-colors duration-state-change whitespace-nowrap"
              >
                <span>Explorar Cursos</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to={freeSampleCourseId ? `/cursos/${freeSampleCourseId}` : '/cursos'}
                className="inline-flex items-center justify-center gap-2 bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant px-6 py-3 rounded-md font-body text-label-lg hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-state-change whitespace-nowrap"
              >
                <span>Aula Grátis</span>
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-6 pt-1 text-light-on-surface-variant">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-light-secondary shrink-0" aria-hidden="true" />
                <span className="font-body text-body-sm">Acesso imediato</span>
              </div>
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-light-secondary shrink-0" aria-hidden="true" />
                <span className="font-body text-body-sm">M-Pesa e e-Mola</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-md border border-light-outline-variant bg-light-surface p-2 shadow-sm">
              <SafeImage
                src={heroPreviewUrl}
                alt="Prévia dos cursos disponíveis na plataforma CursaQI"
                fallbackLabel="CursaQI"
                className="w-full aspect-video object-cover rounded-sm"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Estatísticas */}
      <section className="bg-light-background border-b border-light-outline-variant py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex items-center gap-4 shadow-sm">
            <div className="w-11 h-11 rounded-md bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
                {platformStats.activeUsers.toLocaleString('pt-PT')}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Alunos ativos na plataforma
              </p>
            </div>
          </div>

          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex items-center gap-4 shadow-sm">
            <div className="w-11 h-11 rounded-md bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
                {platformStats.publishedCourses.toLocaleString('pt-PT')}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Cursos práticos disponíveis
              </p>
            </div>
          </div>

          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex items-center gap-4 shadow-sm">
            <div className="w-11 h-11 rounded-md bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
                {platformStats.completionRate}%
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Taxa de conclusão dos alunos
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categorias Dinâmicas */}
      <section className="py-12 bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-md text-light-on-surface">
                Categorias
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                Escolha uma área e explore os cursos disponíveis.
              </p>
            </div>
            <Link
              to="/cursos"
              className="inline-flex items-center gap-1 font-body text-label-lg text-light-primary hover:underline whitespace-nowrap shrink-0"
            >
              <span>Ver todas</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {categories.map((cat) => {
              const count = courses.filter((c) => c.category === cat).length;
              return (
                <Link
                  key={cat}
                  to={`/cursos?cat=${encodeURIComponent(cat)}`}
                  className="bg-light-background border border-light-outline-variant hover:border-light-primary/50 hover:bg-light-primary-container/30 rounded-md p-4 flex items-center justify-between gap-3 transition-colors group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-md bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                      <FolderOpen className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-headline text-label-lg text-light-on-surface truncate group-hover:text-light-primary transition-colors">
                        {cat}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                        {count} {count === 1 ? 'curso' : 'cursos'}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-light-outline group-hover:text-light-primary shrink-0" />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Cursos em Destaque */}
      <section id="cursos" className="py-16 bg-light-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
                Cursos em Destaque
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Formações completas selecionadas pela nossa equipa pedagógica.
              </p>
            </div>
            <Link
              to="/cursos"
              className="inline-flex items-center gap-1.5 font-body text-label-lg text-light-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm whitespace-nowrap shrink-0"
            >
              <span>Ver catálogo completo</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {featuredCourses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        </div>
      </section>

      {/* Por que escolher a plataforma */}
      <section
        id="beneficios"
        className="py-16 bg-light-surface-container-lowest border-y border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-10">
          <div className="max-w-2xl flex flex-col gap-2">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              Por que escolher a CursaQI
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Estrutura pensada para quem precisa de flexibilidade sem abrir mão do rigor técnico.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <article className="bg-light-background border border-light-outline-variant rounded-md p-6 flex flex-col gap-3">
              <div className="w-10 h-10 rounded-md bg-light-primary-container text-light-on-primary-container flex items-center justify-center">
                <Laptop className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-headline text-title-md text-light-on-surface">
                Projetos práticos reais
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Construa portfólio desde a primeira semana com exercícios guiados e revisão de código.
              </p>
            </article>

            <article className="bg-light-background border border-light-outline-variant rounded-md p-6 flex flex-col gap-3">
              <div className="w-10 h-10 rounded-md bg-light-primary-container text-light-on-primary-container flex items-center justify-center">
                <Award className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-headline text-title-md text-light-on-surface">
                Certificado de participação
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Receba um certificado digital de participação na plataforma CursaQI (não válido para concursos públicos).
              </p>
            </article>

            <article className="bg-light-background border border-light-outline-variant rounded-md p-6 flex flex-col gap-3">
              <div className="w-10 h-10 rounded-md bg-light-primary-container text-light-on-primary-container flex items-center justify-center">
                <Clock className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-headline text-title-md text-light-on-surface">
                Acesso vitalício
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Estude no seu ritmo, descarregue materiais em PDF e reveja as aulas sempre que precisar.
              </p>
            </article>

            <article className="bg-light-background border border-light-outline-variant rounded-md p-6 flex flex-col gap-3">
              <div className="w-10 h-10 rounded-md bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
                <Wallet className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-headline text-title-md text-light-on-surface">
                Pagamento simplificado
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Matricule-se em segundos com M-Pesa, e-Mola, cartão bancário ou transferência direta.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Depoimentos (apenas avaliações reais da plataforma) */}
      {reviews.length > 0 && (
        <section id="depoimentos" className="py-16 bg-light-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-10">
            <div className="flex flex-col gap-2">
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
                O que dizem os nossos alunos
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Avaliações reais de quem concluiu cursos na CursaQI.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {reviews.slice(0, 3).map((review) => {
                const initials = review.author
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();
                return (
                  <article
                    key={review.id}
                    className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4"
                  >
                    <div
                      className="flex items-center gap-1 text-warning"
                      aria-label={`${review.rating} de 5 estrelas`}
                    >
                      {Array.from({ length: review.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-warning" aria-hidden="true" />
                      ))}
                    </div>
                    <p className="font-body text-body-md text-light-on-surface flex-1">
                      &ldquo;{review.comment}&rdquo;
                    </p>
                    <div className="flex items-center gap-3 pt-2 border-t border-light-outline-variant">
                      <div className="w-10 h-10 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center font-headline text-label-lg shrink-0">
                        {initials}
                      </div>
                      <div>
                        <p className="font-headline text-label-lg text-light-on-surface">
                          {review.author}
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {review.createdAt}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* CTA Validar Certificado */}
      <section className="py-14 bg-light-surface-container-lowest border-t border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-light-primary-container border border-light-primary/20 rounded-xl p-6 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4 max-w-2xl">
              <div className="w-12 h-12 rounded-lg bg-light-primary text-white flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-headline text-title-lg sm:text-headline-md text-light-on-primary-container">
                  Empregador ou aluno? Valide um certificado.
                </h2>
                <p className="font-body text-body-sm sm:text-body-md text-light-on-primary-container/80 mt-1">
                  Confirme instantaneamente a autenticidade de qualquer certificado CursaQI através do seu código único.
                </p>
              </div>
            </div>
            <Link
              to="/validar"
              className="inline-flex items-center justify-center gap-2 bg-light-primary hover:bg-primary-hover text-white px-6 py-3 rounded-md font-body text-label-lg transition-colors whitespace-nowrap shrink-0"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Validar Certificado</span>
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
