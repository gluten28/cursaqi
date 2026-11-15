import React, { useState, useEffect, useRef } from "react";
import {
  Users,
  Send,
  Lightbulb,
  HelpCircle,
  MessageCircle,
  MessageSquare,
  Sparkles,
  ShieldCheck,
  RotateCw,
  CheckCircle2,
  LogIn,
} from "lucide-react";
import { ChatMessage, ChatCategory, UserProfile } from "../types";
import { dbGetChatMessages, dbSendChatMessage, dbSubscribeToChat } from "../supabase";

interface CommunityViewProps {
  currentUser: UserProfile | null;
  onRequireAuth?: () => void;
}

const CATEGORY_CONFIG: Record<
  Exclude<ChatCategory, "suporte">,
  { label: string; icon: React.ReactNode; color: string; badge: string }
> = {
  geral: {
    label: "Geral",
    icon: <Sparkles className="h-3.5 w-3.5 text-teal-600" />,
    color: "bg-teal-50 text-teal-800 border-teal-200",
    badge: "Geral",
  },
  pergunta: {
    label: "Dúvidas",
    icon: <HelpCircle className="h-3.5 w-3.5 text-sky-600" />,
    color: "bg-sky-50 text-sky-800 border-sky-200",
    badge: "Dúvidas",
  },
  ideia: {
    label: "Ideias",
    icon: <Lightbulb className="h-3.5 w-3.5 text-amber-600" />,
    color: "bg-amber-50 text-amber-800 border-amber-200",
    badge: "Ideias",
  },
  sugestao: {
    label: "Sugestões",
    icon: <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />,
    color: "bg-emerald-50 text-emerald-800 border-emerald-200",
    badge: "Sugestões",
  },
  ajuda: {
    label: "Ajuda",
    icon: <MessageSquare className="h-3.5 w-3.5 text-rose-600" />,
    color: "bg-rose-50 text-rose-800 border-rose-200",
    badge: "Ajuda",
  },
};

export default function CommunityView({ currentUser, onRequireAuth }: CommunityViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<Exclude<ChatCategory, "suporte">>("geral");
  const [filterCategory, setFilterCategory] = useState<
    Exclude<ChatCategory, "suporte"> | "todas"
  >("todas");
  const [guestName, setGuestName] = useState(() => {
    try {
      return localStorage.getItem("cursaqi_chat_guest_name") || "";
    } catch {
      return "";
    }
  });
  const [isSending, setIsSending] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const loadMessages = async () => {
    setIsLoading(true);
    try {
      const allMsgs = await dbGetChatMessages();
      const communityOnly = allMsgs.filter((m) => m.category !== "suporte");
      setMessages(communityOnly);
    } catch (err) {
      console.error("Erro ao carregar mensagens da comunidade:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();

    const unsubscribe = dbSubscribeToChat((newMsg) => {
      if (newMsg.category === "suporte") return;
      setMessages((prev) => {
        if (prev.some((m) => m.id === newMsg.id)) return prev;
        return [...prev, newMsg];
      });
    });

    return () => {
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, filterCategory]);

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
          localStorage.setItem("cursaqi_chat_guest_name", trimmedGuest);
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
        category: selectedCategory,
      });

      if (created) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === created.id)) return prev;
          return [...prev, created];
        });
        setInputMessage("");
      }
    } catch (err) {
      console.error("Erro ao enviar mensagem para a comunidade:", err);
    } finally {
      setIsSending(false);
    }
  };

  const filteredMessages =
    filterCategory === "todas"
      ? messages
      : messages.filter((m) => m.category === filterCategory);

  const formatMessageTime = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return "";
      const now = new Date();
      const isToday = date.toDateString() === now.toDateString();
      const hours = date.getHours().toString().padStart(2, "0");
      const minutes = date.getMinutes().toString().padStart(2, "0");
      if (isToday) {
        return `Hoje às ${hours}:${minutes}`;
      }
      return `${date.getDate().toString().padStart(2, "0")}/${(date.getMonth() + 1)
        .toString()
        .padStart(2, "0")} às ${hours}:${minutes}`;
    } catch {
      return "";
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-sans" id="community-view-root">
      {/* Page Header */}
      <div className="bg-[#0a2540] text-white rounded-2xl p-6 sm:p-8 border border-slate-800 shadow-sm mb-6 text-left">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 bg-[#0d9488] text-white text-xs font-bold px-3 py-1 rounded-full">
                <Users className="h-3.5 w-3.5" />
                Fórum de Estudantes
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Comunidade de Aprendizagem CursaQi
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 font-sans leading-relaxed">
              Coloque dúvidas sobre as aulas, partilhe ideias e converse diretamente com o Formador Aldo Valige e colegas de curso.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={loadMessages}
              disabled={isLoading}
              className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl border border-slate-700 transition-colors cursor-pointer"
            >
              <RotateCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin text-[#2dd4bf]" : ""}`} />
              <span>Atualizar</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Forum Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[680px]">
        {/* Category Filters Top Bar */}
        <div className="bg-slate-50 border-b border-slate-200 p-3.5 sm:px-6 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setFilterCategory("todas")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                filterCategory === "todas"
                  ? "bg-[#0a2540] text-white border-[#0a2540]"
                  : "bg-white text-slate-600 hover:bg-slate-100 border-slate-200"
              }`}
            >
              Todas ({messages.length})
            </button>
            {(["geral", "pergunta", "ideia", "sugestao", "ajuda"] as const).map((cat) => {
              const cfg = CATEGORY_CONFIG[cat];
              const count = messages.filter((m) => m.category === cat).length;
              return (
                <button
                  key={cat}
                  onClick={() => setFilterCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border ${
                    filterCategory === cat
                      ? "bg-[#0d9488] text-white border-[#0d9488]"
                      : "bg-white text-slate-600 hover:bg-slate-100 border-slate-200"
                  }`}
                >
                  <span>{cfg.badge}</span>
                  {count > 0 && <span className="opacity-80 text-[11px]">({count})</span>}
                </button>
              );
            })}
          </div>
        </div>

        {/* Message Feed */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-slate-50/50 text-left">
          {filteredMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-500 space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-teal-50 border border-teal-200 flex items-center justify-center text-[#0d9488]">
                <Users className="h-7 w-7" />
              </div>
              <h3 className="font-bold text-[#0a2540] text-base">
                Nenhuma publicação nesta categoria
              </h3>
              <p className="text-xs text-slate-500 max-w-sm">
                Seja o primeiro a colocar uma dúvida ou partilhar uma sugestão com a turma.
              </p>
            </div>
          ) : (
            filteredMessages.map((msg) => {
              const isFormador = msg.authorRole === "formador";
              const isAdmin = msg.authorRole === "admin";
              const catCfg =
                CATEGORY_CONFIG[msg.category as Exclude<ChatCategory, "suporte">] ||
                CATEGORY_CONFIG.geral;

              return (
                <div
                  key={msg.id}
                  className={`rounded-2xl p-4 sm:p-5 shadow-2xs transition-all border ${
                    isFormador
                      ? "bg-teal-50/70 border-teal-300"
                      : "bg-white border-slate-200"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2.5 mb-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 font-bold text-xs ${
                          isFormador
                            ? "bg-[#0d9488] text-white"
                            : isAdmin
                            ? "bg-[#0a2540] text-white"
                            : "bg-slate-100 text-[#0a2540] border border-slate-200"
                        }`}
                      >
                        {isFormador ? (
                          <ShieldCheck className="h-4 w-4" />
                        ) : (
                          msg.authorName.slice(0, 2).toUpperCase()
                        )}
                      </div>

                      <div className="flex flex-col min-w-0 text-left">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-xs sm:text-sm text-[#0a2540] truncate">
                            {msg.authorName}
                          </span>
                          {isFormador && (
                            <span className="bg-[#0d9488] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shrink-0">
                              Formador
                            </span>
                          )}
                          {isAdmin && !isFormador && (
                            <span className="bg-[#0a2540] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shrink-0">
                              Administração
                            </span>
                          )}
                          {msg.authorRole === "aluno" && (
                            <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2.5 py-0.5 rounded-full shrink-0">
                              Estudante
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-400">
                          {formatMessageTime(msg.createdAt)}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${catCfg.color}`}
                    >
                      {catCfg.badge}
                    </span>
                  </div>

                  <p className="text-slate-700 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap break-words font-sans">
                    {msg.message}
                  </p>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Composer */}
        <form
          onSubmit={handleSendMessage}
          className="bg-white border-t border-slate-200 p-4 sm:p-5 space-y-3"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs font-semibold text-slate-500 mr-1">Assunto:</span>
              {(["geral", "pergunta", "ideia", "sugestao", "ajuda"] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? "bg-[#0d9488] text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {CATEGORY_CONFIG[cat].label}
                </button>
              ))}
            </div>

            {currentUser ? (
              <div className="flex items-center gap-1.5 text-xs text-[#0d9488] font-semibold shrink-0">
                <CheckCircle2 className="h-4 w-4 text-[#0d9488]" />
                <span>
                  A publicar como <strong>{currentUser.fullName}</strong>
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <input
                  type="text"
                  placeholder="Seu nome (visitante)..."
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-xl w-full sm:w-44 focus:outline-none focus:border-[#0a2540]"
                />
                {onRequireAuth && (
                  <button
                    type="button"
                    onClick={onRequireAuth}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#0d9488] hover:underline shrink-0 cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    Entrar
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Escreva a sua dúvida, ideia ou comentário para a comunidade..."
              disabled={isSending}
              className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#0a2540] transition-colors"
            />
            <button
              type="submit"
              disabled={!inputMessage.trim() || isSending}
              className="inline-flex items-center gap-2 bg-[#0a2540] hover:bg-[#163a5f] disabled:opacity-40 text-white px-5 py-3 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
              <span>{isSending ? "A enviar..." : "Publicar"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
