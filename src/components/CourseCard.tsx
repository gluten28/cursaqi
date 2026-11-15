import React from "react";
import { Heart, Share2, Play, Star, User } from "lucide-react";
import { Course } from "../types";

interface CourseCardProps {
  key?: string;
  course: Course;
  isWishlisted: boolean;
  onToggleWishlist: (courseId: string) => void;
  onViewDetails: (course: Course) => void;
  onShare?: (course: Course) => void;
}

export default function CourseCard({
  course,
  isWishlisted,
  onToggleWishlist,
  onViewDetails,
  onShare,
}: CourseCardProps) {
  const renderPrice = () => {
    if (course.price === 0) {
      return (
        <span
          className="text-sm font-bold text-emerald-700"
          id={`price-free-${course.id}`}
        >
          Gratuito
        </span>
      );
    }
    return (
      <div className="flex items-center gap-2" id={`price-box-${course.id}`}>
        <span
          className="text-xs text-slate-400 line-through"
          id={`price-old-${course.id}`}
        >
          {Math.round(course.price * 1.5).toLocaleString("pt-PT")} MT
        </span>
        <span
          className="text-sm font-bold text-[#0a2540]"
          id={`price-new-${course.id}`}
        >
          {course.price.toLocaleString("pt-PT")} MT
        </span>
      </div>
    );
  };

  return (
    <div
      className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-slate-300 hover:shadow-md transition-all shadow-2xs"
      id={`course-card-root-${course.id}`}
    >
      {/* Top Image Banner */}
      <div
        className="relative w-full aspect-video bg-[#0a2540] overflow-hidden cursor-pointer border-b border-slate-200"
        id={`card-banner-wrapper-${course.id}`}
        onClick={() => onViewDetails(course)}
      >
        <img
          src={course.image}
          alt={course.title}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
          id={`card-img-${course.id}`}
        />

        {/* Category Tag */}
        <div
          className="absolute top-3 left-3 bg-[#0a2540] text-white text-[11px] font-semibold px-3 py-1 rounded-lg"
          id={`tag-${course.id}`}
        >
          {course.tag || course.category}
        </div>

        {/* Solid Action Icon Buttons */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
          {onShare && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onShare(course);
              }}
              className="w-8 h-8 rounded-lg bg-white hover:bg-[#0a2540] text-[#0a2540] hover:text-white flex items-center justify-center border border-slate-200 cursor-pointer transition-colors shadow-xs"
              title="Partilhar curso"
              id={`share-btn-${course.id}`}
            >
              <Share2 className="h-4 w-4" />
            </button>
          )}

          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(course.id);
            }}
            className={`w-8 h-8 rounded-lg flex items-center justify-center border cursor-pointer transition-colors shadow-xs ${
              isWishlisted
                ? "bg-rose-600 text-white border-rose-600"
                : "bg-white hover:bg-slate-100 text-slate-700 border-slate-200"
            }`}
            title={isWishlisted ? "Remover dos favoritos" : "Guardar nos favoritos"}
            id={`wishlist-btn-${course.id}`}
          >
            <Heart className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`} />
          </button>
        </div>
      </div>

      {/* Main Card Body */}
      <div
        className="p-5 flex-1 flex flex-col justify-between bg-white"
        id={`card-body-wrapper-${course.id}`}
      >
        <div className="text-left" id={`card-inner-text-${course.id}`}>
          {/* Instructor Row */}
          <div className="flex items-center gap-1.5 mb-2 text-slate-600" id={`instructor-row-${course.id}`}>
            <User className="h-3.5 w-3.5 text-[#0d9488] shrink-0" />
            <span
              className="text-xs font-medium text-slate-600 truncate"
              id={`instructor-name-${course.id}`}
            >
              {course.instructorName}
            </span>
          </div>

          {/* Course Title */}
          <h4
            className="font-display font-bold text-base text-[#0a2540] leading-snug mb-3 line-clamp-2 min-h-[2.75rem] hover:text-[#0d9488] transition-colors cursor-pointer"
            id={`card-title-${course.id}`}
            onClick={() => onViewDetails(course)}
          >
            {course.title}
          </h4>

          {/* Metadata Row */}
          <div
            className="flex items-center gap-4 text-xs text-slate-600 mb-4"
            id={`meta-row-${course.id}`}
          >
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
              <Play className="h-3.5 w-3.5 text-[#0d9488] fill-current" />
              {course.lessonsCount} aulas
            </span>
            <span className="inline-flex items-center gap-1 font-medium text-slate-700">
              <Star className="h-3.5 w-3.5 text-amber-500 fill-current" />
              {course.rating.toFixed(1)}
            </span>
          </div>
        </div>

        {/* Footer Actions */}
        <div
          className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2"
          id={`card-footer-${course.id}`}
        >
          <div id={`price-showcase-${course.id}`}>
            {renderPrice()}
          </div>

          <button
            onClick={() => onViewDetails(course)}
            className="px-4 py-2.5 bg-[#0a2540] hover:bg-[#0d9488] text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
            id={`details-link-${course.id}`}
          >
            {course.price === 0 ? "Começar Grátis" : "Ver Curso"}
          </button>
        </div>
      </div>
    </div>
  );
}
