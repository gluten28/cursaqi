import React from "react";
import { Folder } from "lucide-react";
import { Category } from "../types";

interface CategoriesProps {
  categories: Category[];
  selectedCategoryId: string | null;
  onSelectCategory: (id: string | null) => void;
}

export default function Categories({
  categories,
  selectedCategoryId,
  onSelectCategory,
}: CategoriesProps) {
  return (
    <section
      className="w-full bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 text-left shadow-2xs"
      id="cursaqi-categories-section"
    >
      <div className="w-full" id="categories-container">
        <div
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-200 pb-4 mb-6"
          id="categories-heading-wrap"
        >
          <div>
            <h2
              className="font-display text-xl sm:text-2xl font-bold text-[#0a2540] tracking-tight"
              id="categories-title"
            >
              Áreas de Estudo
            </h2>
            <p
              className="text-slate-600 text-xs mt-1 font-sans max-w-xl"
              id="categories-description"
            >
              Selecione uma área para filtrar os cursos disponíveis.
            </p>
          </div>

          {selectedCategoryId && (
            <button
              onClick={() => onSelectCategory(null)}
              className="px-4 py-2 bg-[#0a2540] hover:bg-[#0d9488] text-white text-xs font-semibold rounded-xl cursor-pointer self-start sm:self-auto"
            >
              Ver Todas
            </button>
          )}
        </div>

        <div
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3"
          id="categories-grid-root"
        >
          {categories.map((cat) => {
            const isSelected = selectedCategoryId === cat.id;

            return (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(isSelected ? null : cat.id)}
                className={`flex items-center justify-between p-4 text-left border rounded-xl transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-[#0a2540] border-[#0a2540] text-white"
                    : "bg-[#f8fafc] border-slate-200 hover:border-[#0a2540] text-[#0a2540]"
                }`}
                id={`category-pill-${cat.id}`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Folder
                    className={`h-4 w-4 shrink-0 fill-current ${
                      isSelected ? "text-[#2dd4bf]" : "text-[#0d9488]"
                    }`}
                  />
                  <span
                    className="font-semibold text-xs sm:text-sm truncate"
                    id={`category-name-${cat.id}`}
                  >
                    {cat.name}
                  </span>
                </div>

                <span
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                    isSelected
                      ? "bg-[#0d9488] text-white"
                      : "bg-white text-slate-600 border border-slate-200"
                  }`}
                  id={`category-count-${cat.id}`}
                >
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
