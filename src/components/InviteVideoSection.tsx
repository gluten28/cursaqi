import React, { useState } from "react";
import { Play, Video, CheckCircle2, Award } from "lucide-react";
import { extractWistiaId } from "../utils/videoUtils";
import { useWistia } from "../hooks/useWistia";

export const WISTIA_INVITE_VIDEO_URL = "https://fast.wistia.net/embed/iframe/b84w9s3h6v";

interface InviteVideoSectionProps {
  videoUrl?: string;
  onRegisterClick: () => void;
  onLoginClick: () => void;
  onExploreCourses?: () => void;
}

export default function InviteVideoSection({
  videoUrl = WISTIA_INVITE_VIDEO_URL,
  onRegisterClick,
  onLoginClick,
}: InviteVideoSectionProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  useWistia();

  const wistiaMediaId = extractWistiaId(videoUrl);

  return (
    <section
      className="w-full bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-8 text-left"
      id="invite-video-section"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Column (7 cols): Wistia Video Player Frame */}
        <div className="lg:col-span-7 flex flex-col space-y-3">
          {/* Video Container 16:9 */}
          <div className="relative w-full aspect-video bg-[#0a2540] rounded-2xl overflow-hidden border border-slate-200">
            {isPlaying && wistiaMediaId ? (
              <iframe
                src={`https://fast.wistia.net/embed/iframe/${wistiaMediaId}?autoPlay=true`}
                title="Vídeo de Apresentação • Formador Aldo Valige"
                allow="autoplay; fullscreen"
                allowFullScreen
                className="w-full h-full border-0"
              />
            ) : (
              <div
                onClick={() => setIsPlaying(true)}
                className="relative w-full h-full cursor-pointer group flex flex-col items-center justify-center p-6 bg-[#0a2540]"
              >
                <img
                  src="https://images.unsplash.com/photo-1531482615713-2afd69097998?q=80&w=1280&auto=format&fit=crop"
                  alt="Apresentação do Formador Aldo Valige"
                  className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:opacity-50 transition-opacity"
                />

                <div className="relative z-10 flex flex-col items-center text-center space-y-3">
                  <div className="w-16 h-16 rounded-full bg-[#0d9488] group-hover:bg-[#0f766e] text-white flex items-center justify-center shadow-lg transition-transform group-hover:scale-105">
                    <Play className="h-7 w-7 fill-current ml-0.5" />
                  </div>
                  <span className="text-sm font-bold text-white">
                    Assistir vídeo de boas-vindas
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column (5 cols): Direct Explanation & CTAs */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-5 text-left">
          <div className="space-y-2">
            <h2 className="font-display font-bold text-xl sm:text-2xl text-[#0a2540] tracking-tight leading-snug">
              Conheça a plataforma por dentro
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-sans leading-relaxed">
              Veja como funcionam as nossas aulas gravadas e como pode estudar ao seu próprio ritmo, em qualquer dispositivo.
            </p>
          </div>

          <div className="space-y-3">
            <div className="p-3.5 bg-[#f8fafc] border border-slate-200 rounded-xl flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#0a2540] text-white flex items-center justify-center shrink-0 mt-0.5">
                <Video className="h-4 w-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-[#0a2540] block">
                  Aulas gravadas passo a passo
                </span>
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                  Assista e reveja as explicações sempre que precisar.
                </p>
              </div>
            </div>

            <div className="p-3.5 bg-[#f8fafc] border border-slate-200 rounded-xl flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#0d9488] text-white flex items-center justify-center shrink-0 mt-0.5">
                <CheckCircle2 className="h-4 w-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-[#0a2540] block">
                  Exercícios práticos e exame final
                </span>
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                  Teste o que aprendeu ao longo dos módulos.
                </p>
              </div>
            </div>

            <div className="p-3.5 bg-[#f8fafc] border border-slate-200 rounded-xl flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#0a2540] text-white flex items-center justify-center shrink-0 mt-0.5">
                <Award className="h-4 w-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-[#0a2540] block">
                  Certificado de participação
                </span>
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                  Certificado digital imediato e envio físico gratuito.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={onRegisterClick}
              className="flex-1 py-3 px-5 bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer text-center"
            >
              Começar Agora Grátis
            </button>

            <button
              onClick={onLoginClick}
              className="py-3 px-5 bg-[#0a2540] hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer text-center"
            >
              Já Tenho Conta
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
