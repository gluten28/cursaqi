import React from "react";
import { ArrowLeft, Printer, X, ShieldAlert, Award, Truck } from "lucide-react";
import { Course, UserProfile } from "../types";

interface CertificateModalProps {
  course: Course;
  user: UserProfile;
  examScore: number;
  examDate: string;
  certificateId: string;
  onClose: () => void;
}

export default function CertificateModal({
  course,
  user,
  examScore,
  examDate,
  certificateId,
  onClose,
}: CertificateModalProps) {
  const workload = course.lessonsCount * 3;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="w-full min-h-screen bg-[#f1f5f9] font-sans pb-12 text-slate-900"
      id="certificate-page-view"
    >
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 text-xs font-bold text-white bg-[#0a2540] hover:bg-[#163a5f] transition-colors py-2.5 px-5 rounded-xl cursor-pointer self-start shadow-sm"
            id="back-to-dashboard-btn"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao Painel</span>
          </button>
        </div>

        {/* Regulatory Notice Banner */}
        <div
          className="mb-6 bg-amber-50 border border-amber-200 text-amber-950 p-5 rounded-2xl text-xs leading-relaxed font-sans shadow-sm text-left flex items-start gap-3.5"
          id="cert-regulatory-notice"
        >
          <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <span className="font-bold text-amber-950 text-sm block">
              Finalidade do Certificado de Participação
            </span>
            <p className="text-amber-900 text-xs sm:text-sm leading-relaxed">
              <strong>Nota Obrigatória:</strong> Este certificado é{" "}
              <strong>somente de participação na plataforma CursaQi</strong> e aproveitamento prático nos conteúdos lecionados pelo Formador Aldo Valige.{" "}
              <strong>
                Não concede grau académico nem qualificação profissional regulamentada e não pode ser usado como anexo em concursos de vaga de emprego
              </strong>{" "}
              ou processos públicos seletivos.
            </p>
          </div>
        </div>

        {/* Certificate Container */}
        <div
          className="w-full bg-white rounded-2xl shadow-sm flex flex-col overflow-hidden text-[#0a2540] border border-slate-200"
          id="certificate-modal-box"
        >
          {/* Actions header toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-slate-800 bg-[#0a2540] text-white">
            <div className="flex items-center gap-2.5">
              <Award className="w-5 h-5 text-[#2dd4bf]" />
              <span className="text-xs sm:text-sm font-bold text-white">
                Certificado de Participação • Código {certificateId}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                onClick={handlePrint}
                className="inline-flex items-center gap-2 bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-bold py-2.5 px-4 rounded-xl transition-colors cursor-pointer"
                title="Exportar como PDF ou Imprimir"
              >
                <Printer className="w-4 h-4" />
                <span>Imprimir / Guardar PDF</span>
              </button>
              <button
                onClick={onClose}
                className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-rose-700 border border-slate-700 text-white text-xs font-bold py-2.5 px-4 rounded-xl transition-colors cursor-pointer"
                title="Fechar"
              >
                <X className="w-4 h-4" />
                <span>Fechar</span>
              </button>
            </div>
          </div>

          {/* Certificate Landscape Panel Content */}
          <div className="flex-1 overflow-y-auto p-6 md:p-10 flex justify-center bg-[#f1f5f9]">
            <div
              id="print-certificate-target"
              className="w-full max-w-3xl aspect-[1.414/1] bg-white border-[10px] border-[#0a2540] p-8 md:p-12 shadow-md relative flex flex-col justify-between text-center select-none overflow-hidden rounded-xl"
            >
              <div className="absolute inset-2.5 border border-slate-200 pointer-events-none rounded-lg" />

              {/* Top branding section */}
              <div className="space-y-2 mt-2">
                <div className="flex items-center justify-center gap-2.5">
                  <span className="w-7 h-7 bg-[#0a2540] text-white flex items-center justify-center rounded-lg text-xs font-bold">
                    C
                  </span>
                  <span className="font-display text-base font-bold tracking-wider text-[#0a2540] uppercase">
                    CursaQi • Formação Prática em Informática
                  </span>
                </div>
                <div className="text-xs tracking-wider text-[#0d9488] font-bold uppercase">
                  Certificado de Participação na Plataforma
                </div>
                <div className="w-16 h-0.5 bg-[#0d9488] mx-auto mt-2 rounded-full" />
              </div>

              {/* Central credential statement */}
              <div className="my-6 space-y-4">
                <p className="font-serif italic text-xs sm:text-sm text-slate-600">
                  Certificamos, para fins de participação na plataforma e frequência em curso livre prático, que o(a) estudante
                </p>

                <h3 className="font-display text-2xl md:text-3xl font-extrabold text-[#0a2540] tracking-tight py-1 border-b border-slate-200 max-w-md mx-auto">
                  {user.fullName}
                </h3>

                <p className="font-serif italic text-xs sm:text-sm text-slate-600 leading-relaxed max-w-lg mx-auto">
                  concluiu com êxito todas as aulas do curso prático de Informática ministrado pelo Formador Aldo Valige na plataforma CursaQi, obtendo aproveitamento na avaliação final:
                </p>

                <h4 className="font-display text-lg md:text-xl font-bold text-[#0d9488] tracking-tight uppercase">
                  {course.title}
                </h4>

                <div className="flex justify-center items-center gap-4 text-xs text-slate-700 mt-2">
                  <div className="bg-slate-50 px-3.5 py-1.5 border border-slate-200 rounded-lg">
                    Carga horária estimada: <strong className="text-[#0a2540]">{workload} Horas</strong>
                  </div>
                  <div className="bg-slate-50 px-3.5 py-1.5 border border-slate-200 rounded-lg">
                    Exame final: <strong className="text-[#0a2540]">{examScore}% de aproveitamento</strong>
                  </div>
                </div>
              </div>

              {/* Bottom stamp, signatures & validation section */}
              <div className="grid grid-cols-12 gap-4 items-end mt-4 border-t border-slate-200 pt-5">
                <div className="col-span-4 text-left space-y-1">
                  <div className="text-[10px] font-bold text-slate-500">Registo do Documento</div>
                  <div className="text-[10px] text-slate-700 leading-tight">
                    <span className="block">
                      Emissão: <strong className="text-[#0a2540]">{examDate}</strong>
                    </span>
                    <span className="block mt-0.5">
                      Código: <strong className="text-[#0a2540]">{certificateId}</strong>
                    </span>
                  </div>
                </div>

                <div className="col-span-4 flex flex-col items-center justify-center">
                  <div className="w-32 h-10 relative flex items-center justify-center border-b border-slate-300">
                    <svg viewBox="0 0 100 30" className="w-full h-full text-slate-700 opacity-90">
                      <path
                        d="M10 20 C 25 5, 30 25, 45 10 C 60 -5, 75 18, 90 8 M50 15 L70 5"
                        fill="none"
                        stroke="#0d9488"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                  <div className="text-[10px] text-slate-700 font-bold mt-1.5">
                    Formador Aldo Valige
                  </div>
                </div>

                <div className="col-span-4 flex flex-col items-end">
                  <div className="p-1.5 bg-slate-50 border border-slate-200 rounded-lg">
                    <svg viewBox="0 0 50 50" className="h-[42px] w-[42px] text-slate-800 fill-current">
                      <rect x="0" y="0" width="12" height="12" />
                      <rect x="2" y="2" width="8" height="8" fill="white" />
                      <rect x="4" y="4" width="4" height="4" />
                      <rect x="38" y="0" width="12" height="12" />
                      <rect x="40" y="2" width="8" height="8" fill="white" />
                      <rect x="42" y="4" width="4" height="4" />
                      <rect x="0" y="38" width="12" height="12" />
                      <rect x="2" y="40" width="8" height="8" fill="white" />
                      <rect x="4" y="42" width="4" height="4" />
                      <rect x="18" y="4" width="4" height="4" />
                      <rect x="26" y="2" width="4" height="4" />
                      <rect x="30" y="8" width="4" height="4" />
                      <rect x="6" y="16" width="4" height="4" />
                      <rect x="14" y="22" width="8" height="4" />
                      <rect x="18" y="14" width="4" height="8" />
                      <rect x="28" y="16" width="6" height="4" />
                      <rect x="34" y="24" width="4" height="8" />
                      <rect x="14" y="34" width="8" height="6" />
                      <rect x="26" y="38" width="4" height="6" />
                      <rect x="34" y="36" width="10" height="4" />
                      <rect x="42" y="42" width="6" height="6" />
                    </svg>
                  </div>
                  <span className="text-[9px] text-slate-500 mt-1">Validação Digital</span>
                </div>
              </div>

              <div className="text-[8px] text-slate-500 font-sans border-t border-slate-200 pt-3 leading-tight select-none mt-4 text-center">
                Nota: Este certificado é somente de participação na plataforma CursaQi e comprovação de aproveitamento prático em curso livre. Não possui valor académico nem homologação governamental, e não pode ser usado como anexo em concursos de vaga de emprego ou seleções profissionais regulamentadas.
              </div>
            </div>
          </div>

          {/* Physical Certificate Claim Banner */}
          <div
            className="p-6 bg-slate-50 border-t border-slate-200 text-left space-y-3 font-sans"
            id="physical-certificate-claim-banner"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#0d9488] text-white flex items-center justify-center">
                <Truck className="w-4 h-4" />
              </div>
              <h4 className="text-base font-bold text-[#0a2540]">
                Envio Gratuito do Certificado Físico Impresso
              </h4>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed max-w-3xl">
              Parabéns pela conclusão do curso <strong>{course.title}</strong>! Como aluno aprovado, tem direito a receber o seu{" "}
              <strong>certificado de participação físico na plataforma</strong>, impresso em papel timbrado e assinado (documento de participação na plataforma; não utilizável como anexo em concursos de vaga de emprego).
            </p>
            <div className="bg-white p-4 border border-slate-200 rounded-xl text-xs text-slate-700 space-y-1.5 max-w-xl">
              <span className="block font-bold text-[#0a2540]">
                Dados de envio registados no perfil:
              </span>
              <span className="block">
                <strong>Destinatário:</strong> {user.fullName}
              </span>
              <span className="block">
                <strong>Morada:</strong>{" "}
                {user.address || "Endereço ainda não preenchido no seu perfil."}
              </span>
            </div>
          </div>
        </div>

        <style
          dangerouslySetInnerHTML={{
            __html: `
          @media print {
            body * {
              visibility: hidden !important;
            }
            #print-certificate-target, #print-certificate-target * {
              visibility: visible !important;
            }
            #print-certificate-target {
              position: fixed !important;
              left: 0 !important;
              top: 0 !important;
              width: 100vw !important;
              height: 100vh !important;
              margin: 0 !important;
              padding: 30px !important;
              background: white !important;
              border: 8px solid #0a2540 !important;
              box-shadow: none !important;
              z-index: 99999999 !important;
              display: flex !important;
              flex-direction: column !important;
              justify-content: space-between !important;
              align-items: stretch !important;
              box-sizing: border-box !important;
            }
          }
        `,
          }}
        />
      </div>
    </div>
  );
}
