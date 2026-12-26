import { Bookmark } from 'lucide-react';
import { CourseCard } from '../components/CourseCard';
import { StudentLayout } from '../components/StudentLayout';
import { useApp } from '../context/AppContext';
import { Link } from '../lib/router';

export function FavoritesPage() {
  const { courses, favorites } = useApp();
  const favoriteCourses = courses.filter((c) => favorites.includes(c.id));

  return (
    <StudentLayout title="Favoritos">
      <div className="w-full flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Cursos guardados para estudar mais tarde.
          </p>
          <span className="font-mono text-body-sm text-light-on-surface-variant tabular-nums">
            {favoriteCourses.length} curso{favoriteCourses.length === 1 ? '' : 's'}
          </span>
        </div>
        {favoriteCourses.length === 0 ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-10 text-center flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-md bg-light-primary-container text-light-primary flex items-center justify-center">
              <Bookmark className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Ainda não tem cursos favoritos
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant max-w-md">
              Guarde os cursos que lhe interessam para aceder rapidamente mais tarde.
            </p>
            <Link
              to="/cursos"
              className="mt-2 px-4 py-2 rounded-md bg-light-primary text-light-on-primary font-body text-label-lg hover:opacity-90"
            >
              Explorar catálogo
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {favoriteCourses.map((course) => (
              <CourseCard key={course.id} course={course} showHours />
            ))}
          </div>
        )}
      </div>
    </StudentLayout>
  );
}
