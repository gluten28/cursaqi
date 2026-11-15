import React from "react";
import { Play } from "lucide-react";
import { Course } from "../types";

interface CoursesTvTickerProps {
  courses: Course[];
  onCourseClick: (course: Course) => void;
}

export default function CoursesTvTicker({ courses, onCourseClick }: CoursesTvTickerProps) {
  if (!courses || courses.length === 0) return null;

  const repeatedCourses =
    courses.length < 5
      ? [...courses, ...courses, ...courses, ...courses, ...courses, ...courses]
      : [...courses, ...courses, ...courses];

  return (
    <div
      className="w-full bg-[#0a2540] text-white border-b border-slate-800 overflow-hidden select-none"
      id="courses-tv-ticker-bar"
    >
      <div className="max-w-7xl mx-auto flex items-stretch">
        {/* Left Label */}
        <div className="flex items-center gap-2 px-4 md:px-6 py-2.5 bg-[#071a2e] border-r border-slate-800 shrink-0 z-10 text-left">
          <Play className="h-3.5 w-3.5 text-[#2dd4bf] fill-current shrink-0" />
          <span className="text-xs font-semibold text-white">
            Cursos em Destaque
          </span>
        </div>

        {/* Continuous Sliding Track */}
        <div className="flex-1 overflow-hidden relative flex items-center py-2 px-2">
          <div className="animate-ticker-tape items-center gap-3">
            {repeatedCourses.map((course, index) => {
              const isFree = course.price === 0;

              return (
                <div
                  key={`${course.id}-${index}`}
                  onClick={() => onCourseClick(course)}
                  className="flex items-center gap-3 bg-[#103459] hover:bg-[#164370] border border-slate-700 rounded-xl px-3.5 py-2 cursor-pointer transition-colors shrink-0 text-left"
                  title={`Abrir curso: ${course.title}`}
                >
                  <img
                    src={course.image}
                    alt={course.title}
                    className="w-11 h-8 rounded-lg object-cover shrink-0"
                    referrerPolicy="no-referrer"
                  />

                  <div className="flex flex-col max-w-[220px]">
                    <span className="text-xs font-semibold text-white truncate">
                      {course.title}
                    </span>
                    <span className="text-[11px] font-medium text-[#2dd4bf]">
                      {isFree ? "Gratuito" : `${course.price.toLocaleString("pt-PT")} MT`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
