import React from "react";
import {
  BookOpen,
  GraduationCap,
  ShieldCheck,
  Award,
  Film,
  FolderGit2,
  FileText,
  CheckCircle2,
} from "lucide-react";
import { Course, Category, CourseVideo, DidacticMaterial } from "../types";

interface AboutViewProps {
  courses?: Course[];
  videos?: CourseVideo[];
  categories?: Category[];
  materials?: DidacticMaterial[];
}

export default function AboutView({
  courses = [],
  videos = [],
  categories = [],
  materials = [],
}: AboutViewProps) {
  const totalCourses = courses.length;
  const totalVideos = videos.length;
  const totalCategories = categories.length;
  const totalMaterials = materials.length;

  return (
    <div
      className="w-full bg-[#f1f5f9] font-sans min-h-screen py-8 px-4 sm:px-6 lg:px-8"
      id="about-us-page"
    >
      <div className="w-full max-w-5xl mx-auto space-y-6" id="about-us-container">
        {/* Founder & Lead Instructor Card */}
        <div
          className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm"
          id="founder-profile-card"
        >
          <div className="bg-[#0a2540] px-6 sm:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800">
            <div className="text-left">
              <span className="inline-flex items-center gap-1.5 text-xs text-[#2dd4bf] font-bold mb-1">
                <GraduationCap className="w-4 h-4" />
                Fundador e Formador Principal
              </span>
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-white">
                Aldo Bonífacio Valige
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs bg-[#0d9488] text-white font-bold px-3.5 py-1.5 rounded-xl">
                Desenvolvedor de Sistemas
              </span>
              <span className="text-xs bg-slate-800 border border-slate-700 text-slate-200 font-bold px-3.5 py-1.5 rounded-xl">
                Docente de Informática
              </span>
            </div>
          </div>

          <div className="p-6 sm:p-8 flex flex-col md:flex-row gap-8 items-start">
            {/* Photo */}
            <div className="shrink-0 flex flex-col items-center gap-3 mx-auto md:mx-0">
              <div className="w-40 h-40 md:w-44 md:h-44 rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
                <img
                  src="https://ik.imagekit.io/mdsiwq57o/IMG_20260619_134220.jpg?updatedAt=1781870156054"
                  alt="Aldo Bonífacio Valige"
                  className="w-full h-full object-cover object-top"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="text-center">
                <span className="text-xs font-bold text-[#0a2540] block">Formador CursaQi</span>
                <span className="text-xs text-[#0d9488] font-semibold">Ensino Prático de Tecnologia</span>
              </div>
            </div>

            {/* Bio & Academic Credentials */}
            <div className="flex-1 space-y-5 text-left">
              <div className="space-y-2">
                <h2 className="font-display font-bold text-lg text-[#0a2540]">
                  Perfil Profissional
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed font-sans">
                  Fundador e formador principal da CursaQi, com formação académica em{" "}
                  <strong className="text-[#0a2540]">
                    Licenciatura em Ensino de Administração de Sistemas e Redes Informáticas
                  </strong>{" "}
                  pelo <em>Instituto Superior Dom Bosco</em>, e formado em{" "}
                  <strong className="text-[#0a2540]">Estatística Sanitária</strong> pelo{" "}
                  <em>Instituto Médio Politécnico de Saúde (IMEPS)</em>.
                </p>
                <p className="text-sm text-slate-600 leading-relaxed font-sans">
                  Desenvolvedor de sistemas web e desktop, dedicado a partilhar conhecimento técnico de forma clara, estruturada e orientada para a prática.
                </p>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-xs font-bold text-slate-700">Formação Académica</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex items-start gap-3 p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                    <CheckCircle2 className="w-4 h-4 text-[#0d9488] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-bold text-[#0a2540]">
                        Licenciatura em Ensino de Administração de Sistemas e Redes
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        Instituto Superior Dom Bosco
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                    <CheckCircle2 className="w-4 h-4 text-[#0d9488] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-bold text-[#0a2540]">Estatística Sanitária</div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        Instituto Médio Politécnico de Saúde (IMEPS)
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-bold text-slate-700">Especialidades Técnicas</h3>
                <div className="flex flex-wrap gap-2">
                  {[
                    "Java",
                    "TypeScript",
                    "JavaScript",
                    "HTML & CSS",
                    "React",
                    "Next.js",
                    "Redes Informáticas",
                    "Sistemas Web",
                    "Aplicações Desktop",
                  ].map((skill) => (
                    <span
                      key={skill}
                      className="text-xs font-bold px-3 py-1 bg-slate-100 text-[#0a2540] border border-slate-200 rounded-lg"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* About CursaQi Hero Card */}
        <div
          className="bg-white border border-slate-200 p-6 sm:p-8 text-left rounded-2xl space-y-3 shadow-sm"
          id="about-hero-card"
        >
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#0a2540] tracking-tight">
            Sobre a Plataforma CursaQi
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl font-sans">
            A CursaQi foi criada pelo Formador Aldo Valige para reunir cursos práticos — gratuitos e completos — nas áreas de Informática, Redes, Sistemas e Programação, permitindo que estudantes e profissionais aprendam tecnologia passo a passo em qualquer dispositivo.
          </p>
        </div>

        {/* Core Principles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-left" id="about-principles-grid">
          <div
            className="bg-white border border-slate-200 p-6 rounded-2xl space-y-3 shadow-sm"
            id="principle-1"
          >
            <div className="w-11 h-11 rounded-xl bg-[#0a2540] text-white flex items-center justify-center">
              <BookOpen className="h-5 w-5" />
            </div>
            <h3 className="font-display font-bold text-lg text-[#0a2540]">
              Aulas Práticas e Diretas
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-sans">
              As aulas focam na prática passo a passo, cobrindo desde a utilização essencial de computadores até o desenvolvimento de software e configuração de redes.
            </p>
          </div>

          <div
            className="bg-white border border-slate-200 p-6 rounded-2xl space-y-3 shadow-sm"
            id="principle-2"
          >
            <div className="w-11 h-11 rounded-xl bg-[#0d9488] text-white flex items-center justify-center">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="font-display font-bold text-lg text-[#0a2540]">
              Exercícios e Questionários de Fixação
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-sans">
              Cada curso inclui perguntas interativas e avaliação final para testar os seus conhecimentos e acompanhar a evolução módulo a módulo.
            </p>
          </div>

          <div
            className="bg-[#0a2540] text-white border border-slate-800 p-6 rounded-2xl space-y-3 shadow-sm"
            id="principle-3"
          >
            <div className="w-11 h-11 rounded-xl bg-[#0d9488] text-white flex items-center justify-center">
              <GraduationCap className="h-5 w-5" />
            </div>
            <h3 className="font-display font-bold text-lg text-white">
              Certificado de Participação na Plataforma
            </h3>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-sans">
              Ao concluir as aulas e alcançar a nota mínima no exame final, o estudante emite o seu certificado de participação comprovando a frequência no curso (documento livre de participação na plataforma; não pode ser usado como anexo em concursos de vaga de emprego).
            </p>
          </div>

          <div
            className="bg-white border border-slate-200 p-6 rounded-2xl space-y-3 shadow-sm"
            id="principle-4"
          >
            <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
              <Award className="h-5 w-5" />
            </div>
            <h3 className="font-display font-bold text-lg text-[#0a2540]">
              Cursos Gratuitos e Formações Completas
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-sans">
              Disponibilizamos cursos gratuitos abertos a todos e formações completas com apoio direto e apostilas em PDF para descarregar.
            </p>
          </div>
        </div>

        {/* Real-Time Platform Numbers */}
        <div
          className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 text-left space-y-6 shadow-sm"
          id="about-stats-info"
        >
          <div className="border-b border-slate-200 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-display font-bold text-xl text-[#0a2540]">
                Acervo Pedagógico da Plataforma
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Conteúdos atualmente publicados e disponíveis para estudo
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="about-stats-panel">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#0a2540] text-white flex items-center justify-center shrink-0">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <div className="text-2xl font-display font-extrabold text-[#0a2540]">
                  {totalCourses}
                </div>
                <div className="text-xs text-slate-500 font-semibold">Cursos publicados</div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#0d9488] text-white flex items-center justify-center shrink-0">
                <Film className="h-5 w-5" />
              </div>
              <div>
                <div className="text-2xl font-display font-extrabold text-[#0a2540]">
                  {totalVideos}
                </div>
                <div className="text-xs text-slate-500 font-semibold">Aulas em vídeo</div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <FolderGit2 className="h-5 w-5" />
              </div>
              <div>
                <div className="text-2xl font-display font-extrabold text-[#0a2540]">
                  {totalCategories}
                </div>
                <div className="text-xs text-slate-500 font-semibold">Áreas de estudo</div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#0a2540] text-white flex items-center justify-center shrink-0">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <div className="text-2xl font-display font-extrabold text-[#0a2540]">
                  {totalMaterials}
                </div>
                <div className="text-xs text-slate-500 font-semibold">Apostilas PDF</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
