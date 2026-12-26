import { CheckCircle2, Heart, Star } from 'lucide-react';
import { formatMT, useApp } from '../context/AppContext';
import { Link } from '../lib/router';
import type { Course } from '../types';
import { SafeImage } from './SafeImage';

export function CourseCard({
  course,
  showHours = false,
}: {
  course: Course;
  showHours?: boolean;
}) {
  const { favorites, enrollments, toggleFavorite } = useApp();
  const isFavorite = favorites.includes(course.id);
  const isEnrolled = enrollments.some((e) => e.courseId === course.id);
  const discountPct =
    course.originalPrice && course.originalPrice > course.price
      ? Math.round(((course.originalPrice - course.price) / course.originalPrice) * 100)
      : 0;

  return (
    <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden shadow-sm flex flex-col h-full group hover:border-light-primary/40 transition-colors">
      <div className="aspect-video bg-light-surface-container-low relative overflow-hidden">
        <Link to={`/cursos/${course.id}`} className="block w-full h-full">
          <SafeImage
            src={course.imageUrl}
            alt={course.title}
            fallbackLabel={course.category}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </Link>

        <span className="absolute top-2.5 left-2.5 bg-light-surface-container-lowest/95 text-light-on-surface border border-light-outline-variant px-2 py-0.5 rounded-sm font-body text-label-md pointer-events-none">
          {course.category}
        </span>

        <button
          type="button"
          onClick={() => toggleFavorite(course.id)}
          aria-label={isFavorite ? 'Remover dos favoritos' : 'Guardar nos favoritos'}
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full border flex items-center justify-center transition-colors shadow-xs ${
            isFavorite
              ? 'bg-light-surface-container-lowest border-danger/40 text-danger'
              : 'bg-light-surface-container-lowest/90 border-light-outline-variant text-light-on-surface-variant hover:text-danger'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFavorite ? 'fill-danger' : ''}`} aria-hidden="true" />
        </button>

        {isEnrolled ? (
          <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 bg-accent text-on-accent px-2 py-0.5 rounded-sm font-body text-[11px] font-semibold">
            <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
            <span>Inscrito</span>
          </span>
        ) : discountPct > 0 ? (
          <span className="absolute bottom-2.5 left-2.5 bg-warning text-light-surface-container-lowest px-2 py-0.5 rounded-sm font-mono text-[11px] font-bold">
            -{discountPct}%
          </span>
        ) : null}
      </div>

      <div className="p-4 flex flex-col gap-2.5 flex-1">
        <Link
          to={`/cursos/${course.id}`}
          className="font-headline text-title-md text-light-on-surface hover:text-light-primary transition-colors duration-state-change line-clamp-2"
        >
          {course.title}
        </Link>
        <p className="font-body text-body-sm text-light-on-surface-variant">
          Por {course.instructor}
          {showHours ? ` • ${course.hours}h` : ''}
        </p>
        <div className="flex items-center gap-1.5 mt-auto pt-1">
          <Star className="w-4 h-4 text-warning fill-warning shrink-0" aria-hidden="true" />
          <span className="font-body text-label-lg text-light-on-surface tabular-nums">
            {course.rating.toFixed(1).replace('.', ',')}
          </span>
          <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
            ({course.reviewCount})
          </span>
        </div>
      </div>

      <footer className="px-4 py-3.5 border-t border-light-outline-variant flex items-center justify-between gap-2">
        <div className="flex flex-col leading-tight min-w-0">
          {course.originalPrice && course.originalPrice > course.price && (
            <span className="font-mono text-[11px] text-light-outline line-through tabular-nums">
              {formatMT(course.originalPrice)}
            </span>
          )}
          <span
            className={`font-mono text-mono-md font-semibold tabular-nums whitespace-nowrap ${
              course.price === 0 ? 'text-light-secondary' : 'text-light-on-surface'
            }`}
          >
            {formatMT(course.price)}
          </span>
        </div>
        <Link
          to={isEnrolled ? `/aula/${course.id}` : `/cursos/${course.id}`}
          className={`inline-flex items-center justify-center px-3 py-1.5 rounded-md font-body text-label-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change whitespace-nowrap shrink-0 ${
            isEnrolled
              ? 'bg-accent text-on-accent hover:opacity-90'
              : 'bg-light-surface-container-lowest text-light-primary border border-light-outline-variant hover:bg-light-primary-container'
          }`}
        >
          {isEnrolled ? 'Estudar' : 'Ver detalhes'}
        </Link>
      </footer>
    </article>
  );
}
