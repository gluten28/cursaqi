import React, { useEffect } from "react";
import { Lock, CheckCircle2, X } from "lucide-react";
import { Course } from "../types";

interface AuthWallModalProps {
  isOpen: boolean;
  onClose: () => void;
  course?: Course | null;
  onGoToRegister: () => void;
  onGoToLogin: () => void;
}

export default function AuthWallModal({
  isOpen,
  onClose,
  course,
  onGoToRegister,
  onGoToLogin,
}: AuthWallModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 text-left"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-wall-title"
    >
      <div
        className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#0a2540] text-white p-6 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0d9488] text-white flex items-center justify-center shrink-0">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h3
                id="auth-wall-title"
                className="font-display font-bold text-lg text-white"
              >
                Crie a sua conta para assistir
              </h3>
              <p className="text-xs text-slate-300 mt-0.5">
                O registo é gratuito e leva menos de um minuto
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {course && (
            <div className="flex items-center gap-3.5 p-3.5 bg-[#f8fafc] border border-slate-200 rounded-xl">
              <img
                src={course.image}
                alt={course.title}
                className="w-20 h-14 rounded-lg object-cover border border-slate-200 shrink-0"
                referrerPolicy="no-referrer"
              />
              <div className="min-w-0 flex-1">
                <span className="text-xs font-semibold text-[#0d9488]">
                  {course.category} • {course.lessonsCount} aulas
                </span>
                <h4 className="font-display font-bold text-sm text-[#0a2540] truncate mt-0.5">
                  {course.title}
                </h4>
                <p className="text-xs text-slate-600 mt-0.5">
                  Formador: <strong className="text-[#0a2540]">{course.instructorName}</strong>
                </p>
              </div>
            </div>
          )}

          <div className="space-y-2.5 bg-[#f8fafc] p-4 rounded-xl border border-slate-200 text-xs text-slate-700">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#0d9488] shrink-0" />
              <span>Acesso imediato aos cursos gratuitos e videoaulas</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#0d9488] shrink-0" />
              <span>Exercícios práticos e acompanhamento automático de progresso</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#0d9488] shrink-0" />
              <span>Certificado de participação digital e envio físico gratuito</span>
            </div>
          </div>

          <div className="pt-1 space-y-2.5">
            <button
              onClick={onGoToRegister}
              className="w-full py-3.5 px-4 bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer text-center"
              id="auth-wall-register-btn"
            >
              Criar Conta Gratuita
            </button>

            <button
              onClick={onGoToLogin}
              className="w-full py-3 px-4 bg-[#0a2540] hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer text-center"
              id="auth-wall-login-btn"
            >
              Já tenho conta • Entrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
