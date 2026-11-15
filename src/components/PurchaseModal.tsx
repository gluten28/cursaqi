import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CreditCard, Upload, X, ArrowRight, ArrowLeft, CheckCircle2 } from "lucide-react";
import { Course, UserProfile, PaymentMethod, PaymentTicket } from "../types";
import { dbCreatePaymentTicket, dbUploadReceipt } from "../supabase";

const purchaseSchema = z.object({
  paymentMethodId: z.string().min(1, "Selecione um método de pagamento"),
  payerPhone: z.string().optional(),
});

type PurchaseFormData = z.infer<typeof purchaseSchema>;

interface PurchaseModalProps {
  course: Course;
  currentUser: UserProfile;
  paymentMethods: PaymentMethod[];
  onClose: () => void;
  onTicketCreated: (ticket: PaymentTicket) => void;
}

export default function PurchaseModal({
  course,
  currentUser,
  paymentMethods,
  onClose,
  onTicketCreated,
}: PurchaseModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const activeMethods = paymentMethods.filter((m) => m.isActive);

  const { register, handleSubmit, setValue } = useForm<PurchaseFormData>({
    resolver: zodResolver(purchaseSchema),
    defaultValues: {
      paymentMethodId: "",
      payerPhone: "",
    },
  });

  const handleMethodSelect = (method: PaymentMethod) => {
    setSelectedMethod(method);
    setValue("paymentMethodId", method.id);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (file: File) => {
    setFileError("");
    const allowedTypes = [
      "image/png",
      "image/jpeg",
      "image/jpg",
      "image/webp",
      "application/pdf",
    ];

    if (!allowedTypes.includes(file.type)) {
      setFileError("Apenas ficheiros PNG, JPG, JPEG, WEBP ou PDF são permitidos.");
      setReceiptFile(null);
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setFileError("O tamanho máximo do comprovativo é de 20 MB.");
      setReceiptFile(null);
      return;
    }

    setReceiptFile(file);
  };

  const onSubmit = async (data: PurchaseFormData) => {
    if (!receiptFile) {
      setFileError("O comprovativo de pagamento é obrigatório.");
      return;
    }

    setIsSubmitting(true);
    try {
      const tempTicketNum = `TCK-TEMP-${Date.now()}`;

      const uploadedUrl = await dbUploadReceipt(receiptFile, currentUser.id, tempTicketNum);
      if (!uploadedUrl) {
        setFileError("Falha ao carregar o comprovativo. Tente novamente.");
        setIsSubmitting(false);
        return;
      }

      const ticket = await dbCreatePaymentTicket({
        userId: currentUser.id,
        courseId: course.id,
        paymentMethodId: data.paymentMethodId,
        amount: course.price,
        payerPhone: data.payerPhone || "",
        transactionReference: "",
        receiptUrl: uploadedUrl,
      });

      if (ticket) {
        onTicketCreated(ticket);
      } else {
        setFileError("Erro ao registar o comprovativo na base de dados.");
      }
    } catch (err: any) {
      console.error(err);
      setFileError("Ocorreu um erro no processamento do seu pagamento.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 font-sans">
      <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg shadow-2xl overflow-hidden flex flex-col text-left">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-[#0a2540] text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#0d9488] text-white flex items-center justify-center">
              <CreditCard className="w-4 h-4" />
            </div>
            <h3 className="font-display font-bold text-base">
              {course.id === "PREMIUM_SUBSCRIPTION"
                ? "Ativar Assinatura Premium"
                : "Inscrição no Curso"}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 bg-slate-800 hover:bg-rose-700 rounded-xl transition-colors text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto max-h-[75vh] space-y-6">
          {/* Course Summary */}
          <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <span className="text-xs font-medium text-slate-500 block">
                {course.id === "PREMIUM_SUBSCRIPTION" ? "Plano selecionado" : "Curso selecionado"}
              </span>
              <h4 className="font-display font-bold text-sm text-[#0a2540]">{course.title}</h4>
            </div>
            <div className="text-right shrink-0">
              <span className="text-xs font-medium text-slate-500 block">Valor</span>
              <span className="text-base font-extrabold text-[#0d9488]">
                {course.price.toLocaleString("pt-PT")} MT
              </span>
            </div>
          </div>

          {step === 1 ? (
            <div className="space-y-5">
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-[#0a2540]">
                  1. Escolha o método de pagamento
                </h4>
                <p className="text-xs text-slate-600 leading-normal">
                  Selecione uma opção abaixo para ver os dados de transferência.
                </p>
              </div>

              {activeMethods.length === 0 ? (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-center text-xs text-slate-600 leading-relaxed">
                  Não existem métodos de pagamento disponíveis de momento. Por favor tente mais tarde.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {activeMethods.map((method) => {
                    const isSelected = selectedMethod?.id === method.id;
                    return (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => handleMethodSelect(method)}
                        className={`p-4 rounded-xl border text-center flex flex-col items-center gap-1 cursor-pointer transition-colors ${
                          isSelected
                            ? "bg-[#0a2540] border-[#0a2540] text-white font-bold"
                            : "bg-white border-slate-200 hover:border-[#0a2540] text-[#0a2540]"
                        }`}
                      >
                        <span className="text-xs font-bold">{method.name}</span>
                        <span
                          className={`text-[11px] ${
                            isSelected ? "text-[#2dd4bf]" : "text-slate-500"
                          }`}
                        >
                          {method.type}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {selectedMethod && (
                <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                  <h5 className="text-sm font-bold text-[#0a2540]">
                    Dados para transferência via {selectedMethod.name}
                  </h5>

                  <div className="text-xs text-slate-700 space-y-2 leading-relaxed">
                    {selectedMethod.type === "bank" ? (
                      <div className="grid grid-cols-1 gap-1.5 border-t border-slate-200 pt-2.5 text-xs">
                        <div>
                          <strong>Banco:</strong> {selectedMethod.bank}
                        </div>
                        <div>
                          <strong>Titular:</strong> {selectedMethod.accountName}
                        </div>
                        <div>
                          <strong>Conta:</strong> {selectedMethod.accountNumber}
                        </div>
                        {selectedMethod.nib && (
                          <div>
                            <strong>NIB:</strong> {selectedMethod.nib}
                          </div>
                        )}
                        {selectedMethod.iban && (
                          <div>
                            <strong>IBAN:</strong> {selectedMethod.iban}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="border-t border-slate-200 pt-2.5 text-sm font-bold text-[#0a2540]">
                        Número: {selectedMethod.phone}
                        {selectedMethod.accountName && (
                          <div className="text-xs font-normal text-slate-600 mt-1">
                            Titular: <strong>{selectedMethod.accountName}</strong>
                          </div>
                        )}
                      </div>
                    )}

                    {selectedMethod.instructions && (
                      <div className="border-t border-slate-200 pt-2.5 text-xs text-slate-600">
                        <strong>Instruções:</strong> {selectedMethod.instructions}
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-slate-200 flex justify-end">
                <button
                  type="button"
                  disabled={!selectedMethod}
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-[#0a2540] hover:bg-[#163a5f] disabled:bg-slate-300 text-white font-bold text-xs rounded-xl cursor-pointer disabled:cursor-not-allowed transition-colors"
                >
                  <span>Já efetuei o pagamento</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-[#0a2540]">
                  2. Anexe o comprovativo de pagamento
                </h4>
                <p className="text-xs text-slate-600 leading-normal">
                  Envie a imagem ou PDF do comprovativo para ativarmos o seu acesso.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 p-4 border border-slate-200 rounded-xl">
                <div>
                  <span className="text-slate-500 block">Estudante</span>
                  <span className="font-bold text-[#0a2540]">{currentUser.fullName}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Método escolhido</span>
                  <span className="font-bold text-[#0d9488]">{selectedMethod?.name}</span>
                </div>
              </div>

              {selectedMethod?.type !== "bank" && (
                <div className="flex flex-col text-left">
                  <label className="text-xs font-bold text-slate-700 mb-1.5" htmlFor="p-phone">
                    Número de telefone utilizado no pagamento
                  </label>
                  <input
                    id="p-phone"
                    type="text"
                    placeholder="Ex.: 84XXXXXXX"
                    {...register("payerPhone")}
                    className="px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:bg-white focus:border-[#0a2540] text-sm text-slate-900"
                  />
                </div>
              )}

              <div className="space-y-2 text-left">
                <label className="text-xs font-bold text-slate-700 block">
                  Comprovativo (PNG, JPG, WEBP ou PDF) *
                </label>

                <div
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-2xl p-6 text-center transition-colors ${
                    dragActive
                      ? "border-[#0d9488] bg-teal-50/40"
                      : "border-slate-300 bg-slate-50 hover:border-[#0a2540]"
                  }`}
                >
                  <input
                    type="file"
                    id="receipt-file-input"
                    className="hidden"
                    accept=".png,.jpg,.jpeg,.webp,.pdf"
                    onChange={handleFileChange}
                  />

                  <label htmlFor="receipt-file-input" className="cursor-pointer block space-y-2">
                    <div className="w-10 h-10 rounded-xl bg-[#0a2540] text-white flex items-center justify-center mx-auto">
                      {receiptFile ? (
                        <CheckCircle2 className="w-5 h-5 text-[#2dd4bf]" />
                      ) : (
                        <Upload className="w-5 h-5" />
                      )}
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-[#0a2540]">
                        {receiptFile
                          ? receiptFile.name
                          : "Clique para escolher ou arraste o comprovativo"}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {receiptFile
                          ? `${(receiptFile.size / (1024 * 1024)).toFixed(2)} MB • Clique para alterar`
                          : "Formatos aceites: PNG, JPG, WEBP ou PDF (máx. 20 MB)"}
                      </p>
                    </div>
                  </label>
                </div>

                {fileError && (
                  <span className="text-rose-700 text-xs font-bold block">{fileError}</span>
                )}
              </div>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-slate-200 text-[#0a2540] rounded-xl text-xs font-bold hover:border-[#0a2540] cursor-pointer disabled:cursor-not-allowed"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Voltar</span>
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-[#0d9488] hover:bg-[#0f766e] disabled:bg-slate-400 text-white font-bold text-xs sm:text-sm py-3 rounded-xl cursor-pointer disabled:cursor-not-allowed transition-colors"
                >
                  {isSubmitting ? "A enviar comprovativo..." : "Confirmar e Enviar Comprovativo"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
