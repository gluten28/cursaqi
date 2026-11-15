import React, { useState, useEffect } from "react";
import {
  FileText,
  Eye,
  X,
  ExternalLink,
  CreditCard,
  CheckCircle2,
  Clock,
  AlertCircle,
} from "lucide-react";
import { UserProfile, Course, PaymentMethod, PaymentTicket } from "../types";
import { dbGetPaymentTickets, dbGetPaymentMethods } from "../supabase";

interface UserPaymentsViewProps {
  currentUser: UserProfile;
  courses: Course[];
}

export default function UserPaymentsView({
  currentUser,
  courses,
}: UserPaymentsViewProps) {
  const [tickets, setTickets] = useState<PaymentTicket[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<PaymentTicket | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchTickets = async () => {
    setIsLoading(true);
    try {
      const [dbTickets, dbMethods] = await Promise.all([
        dbGetPaymentTickets(currentUser.id),
        dbGetPaymentMethods(),
      ]);
      setTickets(dbTickets);
      setPaymentMethods(dbMethods);
    } catch (err) {
      console.error("Error loading user tickets data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [currentUser.id]);

  const getStatusBadge = (status: PaymentTicket["status"]) => {
    switch (status) {
      case "APPROVED":
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-lg">
            <CheckCircle2 className="w-3.5 h-3.5 fill-current" />
            Aprovado
          </span>
        );
      case "REJECTED":
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-rose-50 text-rose-800 border border-rose-200 px-2.5 py-1 rounded-lg">
            <AlertCircle className="w-3.5 h-3.5" />
            Rejeitado
          </span>
        );
      case "UNDER_REVIEW":
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-sky-50 text-sky-800 border border-sky-200 px-2.5 py-1 rounded-lg">
            <Clock className="w-3.5 h-3.5" />
            Em análise
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1 rounded-lg">
            <Clock className="w-3.5 h-3.5" />
            Pendente
          </span>
        );
    }
  };

  const getCourseTitle = (courseId: string) => {
    if (courseId === "PREMIUM_SUBSCRIPTION") {
      return "Assinatura Plano Premium (90 Dias)";
    }
    const found = courses.find((c) => c.id === courseId);
    return found ? found.title : "Curso CursaQi";
  };

  const getMethodName = (methodId: string) => {
    const found = paymentMethods.find((m) => m.id === methodId);
    return found ? found.name : methodId;
  };

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString("pt-PT", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    } catch {
      return iso;
    }
  };

  return (
    <div
      className="w-full bg-[#f1f5f9] font-sans min-h-screen py-8 px-4 sm:px-6 lg:px-8"
      id="user-payments-view"
    >
      <div className="w-full max-w-5xl mx-auto space-y-6">
        {/* Header Card */}
        <div
          className="bg-white border border-slate-200 p-6 sm:p-8 rounded-2xl text-left shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6"
          id="payments-summary-card"
        >
          <div className="space-y-1.5">
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#0a2540] tracking-tight">
              Meus Pagamentos
            </h1>
            <p className="text-sm text-slate-600 font-sans leading-relaxed max-w-xl">
              Acompanhe o estado de validação dos seus comprovativos de inscrição. Assim que for aprovado, o acesso ao curso ou plano fica disponível de imediato.
            </p>
          </div>

          <div
            className="bg-slate-50 border border-slate-200 px-5 py-3.5 rounded-xl flex items-center gap-3.5 shrink-0 self-start sm:self-center"
            id="payments-counter"
          >
            <div className="w-10 h-10 rounded-xl bg-[#0a2540] text-white flex items-center justify-center">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-medium text-slate-500 block">Transações</span>
              <span className="text-xl font-extrabold text-[#0a2540]">{tickets.length}</span>
            </div>
          </div>
        </div>

        {/* Tickets Table */}
        <div
          className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"
          id="payments-table-block"
        >
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
            <h2 className="font-display font-bold text-sm text-[#0a2540]">
              Histórico de Comprovativos Enviados
            </h2>
          </div>

          {isLoading ? (
            <div className="p-12 text-center text-xs text-slate-500 font-sans space-y-2">
              <div className="animate-spin h-6 w-6 border-2 border-[#0d9488] border-t-transparent rounded-full mx-auto" />
              <p>A carregar pagamentos...</p>
            </div>
          ) : tickets.length === 0 ? (
            <div className="p-12 text-center text-xs font-sans space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-[#0a2540] flex items-center justify-center mx-auto">
                <FileText className="h-6 w-6" />
              </div>
              <h3 className="font-bold text-sm text-[#0a2540]">
                Nenhum comprovativo enviado ainda
              </h3>
              <p className="max-w-xs mx-auto text-slate-500 leading-relaxed">
                Quando adquirir um curso pago ou plano Premium e anexar o comprovativo, poderá acompanhar a validação nesta página.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left font-sans text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-600 font-bold bg-slate-50/70">
                    <th className="py-3.5 px-5">Código</th>
                    <th className="py-3.5 px-5">Curso / Plano</th>
                    <th className="py-3.5 px-5">Valor</th>
                    <th className="py-3.5 px-5">Método</th>
                    <th className="py-3.5 px-5">Estado</th>
                    <th className="py-3.5 px-5">Data</th>
                    <th className="py-3.5 px-5 text-right">Detalhes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {tickets.map((ticket) => (
                    <tr key={ticket.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3.5 px-5 font-bold text-[#0a2540]">
                        {ticket.ticketNumber}
                      </td>
                      <td
                        className="py-3.5 px-5 font-semibold text-slate-800 truncate max-w-[220px]"
                        title={getCourseTitle(ticket.courseId)}
                      >
                        {getCourseTitle(ticket.courseId)}
                      </td>
                      <td className="py-3.5 px-5 font-extrabold text-[#0a2540] whitespace-nowrap">
                        {ticket.amount.toLocaleString("pt-PT")} MT
                      </td>
                      <td className="py-3.5 px-5 text-slate-600">
                        {getMethodName(ticket.paymentMethodId)}
                      </td>
                      <td className="py-3.5 px-5">{getStatusBadge(ticket.status)}</td>
                      <td className="py-3.5 px-5 text-slate-500 whitespace-nowrap">
                        {formatDate(ticket.createdAt)}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <button
                          onClick={() => setSelectedTicket(ticket)}
                          className="inline-flex items-center gap-1.5 bg-[#0a2540] hover:bg-[#163a5f] text-white text-xs font-bold py-2 px-3.5 rounded-xl transition-colors cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Ver recibo</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Ticket Details Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col text-left">
            <div className="px-6 py-4 bg-[#0a2540] text-white flex items-center justify-between border-b border-slate-800 shrink-0">
              <div>
                <h3 className="font-display font-bold text-base">
                  Comprovativo #{selectedTicket.ticketNumber}
                </h3>
              </div>
              <button
                onClick={() => setSelectedTicket(null)}
                className="p-1.5 hover:bg-slate-800 rounded-xl transition-colors text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[75vh] space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-50 p-4 border border-slate-200 rounded-xl">
                <div className="text-left">
                  <span className="text-xs text-slate-500 block">
                    {selectedTicket.courseId === "PREMIUM_SUBSCRIPTION"
                      ? "Assinatura selecionada"
                      : "Curso selecionado"}
                  </span>
                  <span className="font-bold text-[#0a2540] text-sm">
                    {getCourseTitle(selectedTicket.courseId)}
                  </span>
                </div>
                <div>{getStatusBadge(selectedTicket.status)}</div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
                <div className="border border-slate-200 p-4 rounded-xl bg-white space-y-1.5">
                  <span className="text-xs font-bold text-[#0a2540] block mb-1">
                    Dados do Estudante
                  </span>
                  <p className="text-slate-600">
                    <strong className="text-slate-900">Nome:</strong> {currentUser.fullName}
                  </p>
                  <p className="text-slate-600">
                    <strong className="text-slate-900">E-mail:</strong> {currentUser.email}
                  </p>
                  {currentUser.whatsapp && (
                    <p className="text-slate-600">
                      <strong className="text-slate-900">WhatsApp:</strong> {currentUser.whatsapp}
                    </p>
                  )}
                </div>

                <div className="border border-slate-200 p-4 rounded-xl bg-white space-y-1.5">
                  <span className="text-xs font-bold text-[#0a2540] block mb-1">
                    Dados do Pagamento
                  </span>
                  <p className="text-slate-600">
                    <strong className="text-slate-900">Valor:</strong>{" "}
                    {selectedTicket.amount.toLocaleString("pt-PT")} MT
                  </p>
                  <p className="text-slate-600">
                    <strong className="text-slate-900">Método:</strong>{" "}
                    {getMethodName(selectedTicket.paymentMethodId)}
                  </p>
                  {selectedTicket.payerPhone && (
                    <p className="text-slate-600">
                      <strong className="text-slate-900">Contacto:</strong>{" "}
                      {selectedTicket.payerPhone}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2 text-left">
                <span className="text-xs font-bold text-[#0a2540] block">
                  Ficheiro anexado
                </span>
                <div className="border border-slate-200 rounded-xl bg-slate-50 p-4 flex flex-col items-center justify-center min-h-[160px]">
                  {selectedTicket.receiptUrl.toLowerCase().endsWith(".pdf") ? (
                    <div className="text-center p-6 space-y-3">
                      <FileText className="h-12 w-12 text-[#0d9488] mx-auto" />
                      <p className="text-xs font-bold text-[#0a2540]">
                        Comprovativo em formato PDF
                      </p>
                      <a
                        href={selectedTicket.receiptUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 bg-[#0a2540] hover:bg-[#163a5f] text-white text-xs font-bold py-2.5 px-4 rounded-xl cursor-pointer transition-colors"
                      >
                        <ExternalLink className="h-4 w-4" />
                        <span>Abrir Documento PDF</span>
                      </a>
                    </div>
                  ) : (
                    <div className="w-full flex flex-col items-center gap-3">
                      <img
                        src={selectedTicket.receiptUrl}
                        alt="Comprovativo de Pagamento"
                        className="max-h-[300px] max-w-full object-contain border border-slate-200 rounded-xl bg-white"
                      />
                      <a
                        href={selectedTicket.receiptUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 border border-slate-300 hover:border-[#0a2540] text-[#0a2540] text-xs font-bold py-2 px-4 bg-white rounded-xl cursor-pointer transition-colors"
                      >
                        <ExternalLink className="h-4 w-4" />
                        <span>Ver imagem completa</span>
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {selectedTicket.adminNotes && (
                <div className="p-4 bg-amber-50 border border-amber-200 text-amber-950 rounded-xl text-xs text-left space-y-1">
                  <span className="font-bold block">Observações da Administração</span>
                  <p className="text-amber-900">{selectedTicket.adminNotes}</p>
                </div>
              )}

              <div className="text-xs text-slate-500 flex justify-between border-t border-slate-200 pt-4">
                <span>Enviado em: {formatDate(selectedTicket.createdAt)}</span>
                {selectedTicket.reviewedAt && (
                  <span>Analisado em: {formatDate(selectedTicket.reviewedAt)}</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
