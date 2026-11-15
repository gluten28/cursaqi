import React, { useState, useEffect, useRef } from "react";
import { MessageCircle, Send, RotateCw, X, ExternalLink, ShieldCheck } from "lucide-react";
import { ChatMessage, UserProfile } from "../types";
import { dbGetChatMessages, dbSendChatMessage, dbSubscribeToChat } from "../supabase";

interface LiveChatWidgetProps {
  currentUser: UserProfile | null;
  onRequireAuth?: () => void;
}

export default function LiveChatWidget({ currentUser }: LiveChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [guestName, setGuestName] = useState(() => {
    try {
      return localStorage.getItem("cursaqi_support_guest_name") || "";
    } catch {
      return "";
    }
  });
  const [isSending, setIsSending] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  const loadMessages = async () => {
    setIsLoading(true);
    try {
      const allMsgs = await dbGetChatMessages();
      const supportOnly = allMsgs.filter((m) => m.category === "suporte");
      setMessages(supportOnly);
    } catch (err) {
      console.error("Erro ao carregar mensagens de suporte:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();

    const unsubscribe = dbSubscribeToChat((newMsg) => {
      if (newMsg.category !== "suporte") return;

      setMessages((prev) => {
        if (prev.some((m) => m.id === newMsg.id)) return prev;
        return [...prev, newMsg];
      });

      if (!isOpen) {
        setUnreadCount((c) => c + 1);
      }
    });

    return () => {
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      setUnreadCount(0);
      scrollToBottom();
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages]);

  const scrollToBottom = () => {
    setTimeout(() => {
      if (messagesEndRef.current) {
        messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
      }
    }, 100);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = inputMessage.trim();
    if (!text || isSending) return;

    let authorName = "Visitante";
    let authorRole: ChatMessage["authorRole"] = "visitante";

    if (currentUser) {
      authorName = currentUser.fullName || currentUser.email.split("@")[0];
      if (
        currentUser.email.toLowerCase().includes("valige") ||
        currentUser.fullName.toLowerCase().includes("valige") ||
        currentUser.role === "admin"
      ) {
        authorRole = "formador";
      } else {
        authorRole = "aluno";
      }
    } else {
      const trimmedGuest = guestName.trim();
      if (trimmedGuest) {
        authorName = trimmedGuest;
        try {
          localStorage.setItem("cursaqi_support_guest_name", trimmedGuest);
        } catch {}
      } else {
        authorName = "Visitante";
      }
    }

    setIsSending(true);

    try {
      const created = await dbSendChatMessage({
        userId: currentUser?.id,
        authorName,
        authorRole,
        message: text,
        category: "suporte",
      });

      if (created) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === created.id)) return prev;
          return [...prev, created];
        });
        setInputMessage("");
      }
    } catch (err) {
      console.error("Erro ao enviar mensagem para suporte:", err);
    } finally {
      setIsSending(false);
    }
  };

  const formatMessageTime = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return "";
      const now = new Date();
      const isToday = date.toDateString() === now.toDateString();
      const hours = date.getHours().toString().padStart(2, "0");
      const minutes = date.getMinutes().toString().padStart(2, "0");
      if (isToday) {
        return `${hours}:${minutes}`;
      }
      return `${date.getDate().toString().padStart(2, "0")}/${(date.getMonth() + 1)
        .toString()
        .padStart(2, "0")} ${hours}:${minutes}`;
    } catch {
      return "";
    }
  };

  return (
    <>
      {/* Floating Support Trigger Button */}
      <div className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-40 flex flex-col items-end">
        {!isOpen && unreadCount > 0 && (
          <div className="mb-2 bg-[#0a2540] text-white text-xs px-3.5 py-1.5 rounded-xl shadow-md border border-slate-700">
            <span>
              {unreadCount} nova{unreadCount > 1 ? "s" : ""} mensagem
              {unreadCount > 1 ? "ns" : ""} de suporte
            </span>
          </div>
        )}

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="relative flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-lg transition-colors cursor-pointer bg-[#0a2540] hover:bg-[#163a5f] text-white border border-slate-700"
          aria-label={isOpen ? "Fechar suporte" : "Abrir suporte FalaQI"}
          title="FalaQI - Suporte ao Estudante"
          id="whatsapp-support-floating-button"
        >
          <div className="w-7 h-7 rounded-xl bg-[#0d9488] text-white flex items-center justify-center">
            {isOpen ? (
              <X className="w-4 h-4" />
            ) : (
              <MessageCircle className="w-4 h-4 fill-current" />
            )}
          </div>
          <span className="font-sans font-bold text-xs">
            {isOpen ? "Fechar suporte" : "Suporte FalaQI"}
          </span>

          {!isOpen && unreadCount > 0 && (
            <span className="bg-rose-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
              {unreadCount}
            </span>
          )}
        </button>
      </div>

      {/* Support Chat Window Panel */}
      {isOpen && (
        <div
          className="fixed bottom-36 lg:bottom-22 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[400px] h-[520px] max-h-[75vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden font-sans"
          id="whatsapp-support-window-panel"
        >
          {/* Header */}
          <div className="bg-[#0a2540] text-white px-5 py-4 flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-2.5 text-left">
              <div className="w-8 h-8 rounded-xl bg-[#0d9488] text-white flex items-center justify-center">
                <MessageCircle className="w-4 h-4 fill-current" />
              </div>
              <div>
                <h3 className="font-display font-bold text-sm text-white">
                  Suporte ao Estudante
                </h3>
                <span className="text-[11px] text-[#2dd4bf] block">
                  Atendimento direto CursaQi
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={loadMessages}
                disabled={isLoading}
                className="p-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl transition-colors cursor-pointer"
                title="Atualizar mensagens"
              >
                <RotateCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-2 bg-slate-800 hover:bg-rose-700 text-white rounded-xl transition-colors cursor-pointer"
                title="Fechar"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Direct WhatsApp Callout Banner */}
          <div className="bg-slate-50 border-b border-slate-200 px-4 py-2.5 text-left flex items-center justify-between gap-2">
            <div className="text-xs text-slate-700 font-medium leading-tight">
              Prefere falar diretamente no WhatsApp?
            </div>
            <a
              href="https://wa.me/258873308934?text=Ol%C3%A1%20Formador%20Aldo%20Valige!%20Preciso%20de%20ajuda%20no%20suporte%20da%20CUrsaQi."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors shrink-0 cursor-pointer"
            >
              <span>WhatsApp</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {/* Support Message List */}
          <div
            ref={messagesContainerRef}
            className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#f1f5f9] text-left text-xs"
          >
            <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-1">
              <div className="text-[#0a2540] font-bold text-xs">
                Olá! Como podemos ajudar?
              </div>
              <p className="text-slate-600 text-xs leading-relaxed">
                Envie aqui a sua dúvida sobre cursos, inscrições ou certificados. A nossa equipa responderá brevemente.
              </p>
            </div>

            {messages.length === 0 ? (
              <div className="py-8 flex flex-col items-center justify-center text-center space-y-1.5">
                <p className="text-xs font-bold text-[#0a2540]">
                  Nenhuma mensagem enviada ainda
                </p>
                <p className="text-xs text-slate-500 max-w-xs">
                  Escreva abaixo a sua questão ou utilize o botão do WhatsApp acima.
                </p>
              </div>
            ) : (
              messages.map((msg) => {
                const isFormador = msg.authorRole === "formador";
                const isAdmin = msg.authorRole === "admin";
                const isFromTeam = isFormador || isAdmin;

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col space-y-1 max-w-[90%] rounded-2xl p-3.5 border ${
                      isFromTeam
                        ? "mr-auto bg-white border-teal-300"
                        : "ml-auto bg-[#0a2540] text-white border-[#0a2540]"
                    }`}
                  >
                    <div
                      className={`flex items-center justify-between gap-2 border-b pb-1 mb-1 ${
                        isFromTeam ? "border-slate-100" : "border-slate-700"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className={`font-bold truncate text-xs ${
                            isFromTeam ? "text-[#0a2540]" : "text-white"
                          }`}
                        >
                          {msg.authorName}
                        </span>

                        {isFromTeam && (
                          <span className="inline-flex items-center gap-1 bg-[#0d9488] text-white text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0">
                            <ShieldCheck className="w-3 h-3" />
                            Equipa
                          </span>
                        )}
                      </div>

                      <span
                        className={`text-[10px] ${
                          isFromTeam ? "text-slate-400" : "text-slate-300"
                        }`}
                      >
                        {formatMessageTime(msg.createdAt)}
                      </span>
                    </div>

                    <p
                      className={`text-xs leading-relaxed whitespace-pre-wrap break-words font-sans text-left ${
                        isFromTeam ? "text-slate-800" : "text-white"
                      }`}
                    >
                      {msg.message}
                    </p>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input & Form Area */}
          <form
            onSubmit={handleSendMessage}
            className="bg-white border-t border-slate-200 p-3.5 space-y-2.5"
          >
            {!currentUser && (
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-xs font-semibold text-slate-600">O seu nome:</span>
                <input
                  type="text"
                  placeholder="Digite o seu nome..."
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-xl w-48 focus:outline-none focus:border-[#0a2540] text-slate-900"
                />
              </div>
            )}

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Escreva a sua mensagem..."
                disabled={isSending}
                className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#0a2540] transition-colors"
              />
              <button
                type="submit"
                disabled={!inputMessage.trim() || isSending}
                className="inline-flex items-center gap-1.5 bg-[#0d9488] hover:bg-[#0f766e] disabled:opacity-40 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Enviar</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
