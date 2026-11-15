import React from "react";
import { Award, ExternalLink, ShieldAlert, MapPin, Truck, CheckCircle2, Calendar } from "lucide-react";
import { UserProfile, Course } from "../types";

interface CertificatesViewProps {
  user: UserProfile;
  courses: Course[];
  onViewCertificate: (
    course: Course,
    examScore: number,
    examDate: string,
    certificateId: string
  ) => void;
}

export default function CertificatesView({
  user,
  courses,
  onViewCertificate,
}: CertificatesViewProps) {
  const passProgress =
    user.enrolledCourseProgress?.filter(
      (p) => p.examScore !== undefined && p.examScore >= 80
    ) || [];

  const certificatesData = passProgress
    .map((prog) => {
      const course = courses.find((c) => c.id === prog.courseId);
      return {
        progress: prog,
        course: course,
      };
    })
    .filter((item) => item.course !== undefined) as { progress: any; course: Course }[];

  return (
    <div
      className="w-full bg-[#f1f5f9] font-sans min-h-screen py-8 px-4 sm:px-6 lg:px-8"
      id="certificates-view-tab"
    >
      <div className="w-full max-w-5xl mx-auto space-y-6">
        {/* Page Header */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left">
          <div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#0a2540] tracking-tight">
              Meus Certificados
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Consulte e imprima os seus certificados de participação após concluir os exames finais com nota igual ou superior a 80%.
            </p>
          </div>
          <div className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3 shrink-0 self-start sm:self-center">
            <div className="w-10 h-10 rounded-xl bg-[#0a2540] text-white flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-medium text-slate-500 block">Emitidos</span>
              <span className="text-xl font-extrabold text-[#0a2540]">
                {certificatesData.length}
              </span>
            </div>
          </div>
        </div>

        {/* Info Banner about Physical Certificate */}
        <div
          className="bg-[#0a2540] text-white p-6 sm:p-8 rounded-2xl border border-slate-800 text-left shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-6"
          id="physical-cert-promo-banner"
        >
          <div className="space-y-2.5 max-w-2xl">
            <h2 className="font-display font-bold text-lg sm:text-xl text-white tracking-tight flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#0d9488] text-white flex items-center justify-center shrink-0">
                <Award className="h-5 w-5" />
              </div>
              <span>Certificado de Participação Físico Impresso</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-sans">
              Além da versão digital imediata, em cada curso concluído tem direito ao{" "}
              <strong className="text-white">certificado de participação físico na plataforma</strong>, impresso em papel timbrado e assinado pelo formador.
            </p>
            <p className="text-xs text-slate-300 font-sans flex items-center gap-2 pt-1">
              <MapPin className="h-4 w-4 text-[#2dd4bf] shrink-0" />
              <span>
                Morada de entrega registada:{" "}
                <strong className="text-white">
                  {user.address || "Endereço ainda não preenchido no seu perfil."}
                </strong>
              </span>
            </p>
          </div>
          <div className="flex flex-col justify-center items-center bg-[#071a2e] px-5 py-4 border border-slate-800 rounded-xl shrink-0">
            <Truck className="h-7 w-7 text-[#2dd4bf] mb-1.5" />
            <span className="text-xs font-bold text-white">Envio Postal Gratuito</span>
          </div>
        </div>

        {/* Regulatory Notice Banner */}
        <div
          className="bg-amber-50 border border-amber-200 text-amber-950 p-5 rounded-2xl text-left text-xs leading-relaxed flex items-start gap-3.5 shadow-sm"
          id="cert-view-disclaimer"
        >
          <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <span className="font-bold text-sm block text-amber-950">
              Nota sobre a finalidade do certificado
            </span>
            <p className="text-amber-900 text-xs sm:text-sm leading-relaxed">
              Os certificados emitidos pela CursaQi são{" "}
              <strong>somente de participação na plataforma</strong> e comprovação de frequência nos cursos práticos livres do Formador Aldo Valige.{" "}
              <strong>
                Não concedem grau académico e não podem ser usados como anexo em concursos de vaga de emprego
              </strong>{" "}
              ou processos seletivos públicos regulamentados.
            </p>
          </div>
        </div>

        {certificatesData.length === 0 ? (
          <div className="w-full bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-sm space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 text-[#0a2540] flex items-center justify-center mx-auto">
              <Award className="h-7 w-7" />
            </div>
            <div className="space-y-1.5">
              <h2 className="font-display font-bold text-xl text-[#0a2540]">
                Ainda não possui certificados emitidos
              </h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                Complete as aulas em vídeo de qualquer curso em que está inscrito e realize o exame final com nota igual ou superior a <strong>80%</strong> para emitir o seu certificado.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {certificatesData.map(({ progress, course }) => (
              <div
                key={progress.certificateId}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between p-6 text-left shadow-sm hover:border-[#0a2540] transition-all"
                id={`cert-card-${progress.certificateId}`}
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1 rounded-lg font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5 fill-current" />
                      Aproveitamento: {progress.examScore}%
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500 font-medium">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {progress.examDate}
                    </span>
                  </div>

                  <h3 className="font-display font-bold text-base sm:text-lg text-[#0a2540] line-clamp-2">
                    {course.title}
                  </h3>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex flex-col text-xs text-slate-600 space-y-1">
                    <span>
                      Código de registo:{" "}
                      <strong className="text-[#0a2540]">{progress.certificateId}</strong>
                    </span>
                    <span>
                      Formador: <strong className="text-[#0a2540]">{course.instructorName}</strong>
                    </span>
                  </div>
                </div>

                <div className="border-t border-slate-100 mt-5 pt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <div className="text-xs text-slate-500 leading-snug text-left">
                    <span className="block font-bold text-[#0d9488]">Envio impresso:</span>
                    <span className="block truncate max-w-[210px]">
                      {user.address ? user.address : "Preencha a morada no perfil"}
                    </span>
                  </div>
                  <button
                    onClick={() =>
                      onViewCertificate(
                        course,
                        progress.examScore,
                        progress.examDate,
                        progress.certificateId
                      )
                    }
                    className="bg-[#0a2540] hover:bg-[#163a5f] text-white text-xs font-bold py-2.5 px-4 rounded-xl transition-colors cursor-pointer inline-flex items-center justify-center gap-2 shrink-0"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>Ver Certificado</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
