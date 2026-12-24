import React from "react";
import { Bell, X, Check, Trash2, BellRing } from "lucide-react";
import { PlatformNotification } from "../types";

export const MAPPED_ACTIONS = [
  {
    id: "com_energia",
    name: "Com Energia (Acesso/Boas-vindas)",
    triggerType: "Entrada na plataforma",
    imageUrl: "https://ik.imagekit.io/mdsiwq57o/CursaQI/accoes/com_energia.png",
    defaultTitle: "Conexão Ativada com Sucesso!",
    defaultMessage:
      "Ficamos muito felizes de ter você de volta estudando hoje. Aproveite para concluir as metas pendentes!",
    bgClass: "bg-teal-50 border-teal-200 text-teal-900",
  },
  {
    id: "amando",
    name: "Amando (Fórum Curtida)",
    triggerType: "Engajamento Social",
    imageUrl: "https://ik.imagekit.io/mdsiwq57o/CursaQI/accoes/amando.png",
    defaultTitle: "Seu comentário foi aplaudido!",
    defaultMessage:
      "Outro aluno marcou sua resposta como útil na comunidade.",
    bgClass: "bg-slate-50 border-slate-200 text-slate-900",
  },
  {
    id: "confiante",
    name: "Confiante (Ativação de Streak)",
    triggerType: "Sequência de Estudos",
    imageUrl: "https://ik.imagekit.io/mdsiwq57o/CursaQI/accoes/confiante.png",
    defaultTitle: "Sequência Diária Atualizada",
    defaultMessage:
      "Você manteve seu ritmo de estudos diário ativo e já está mais perto do seu certificado.",
    bgClass: "bg-slate-50 border-slate-200 text-slate-900",
  },
  {
    id: "confuso",
    name: "Confuso (Erros Repetidos)",
    triggerType: "Alerta de Apoio Pedagógico",
    imageUrl: "https://ik.imagekit.io/mdsiwq57o/CursaQI/accoes/confuso.png",
    defaultTitle: "Sugestão de Revisão de Conteúdo",
    defaultMessage:
      "Identificamos tentativas incorretas na mesma questão. Recomendamos rever a aula correspondente.",
    bgClass: "bg-slate-50 border-slate-200 text-slate-900",
  },
  {
    id: "desanimado",
    name: "Desanimado (Inatividade de 1 Semana)",
    triggerType: "Apoio e Retenção",
    imageUrl: "https://ik.imagekit.io/mdsiwq57o/CursaQI/accoes/desanimado.png",
    defaultTitle: "Sentimos sua Ausência",
    defaultMessage:
      "Faz mais de uma semana que você não acessa o curso. Dê um pequeno passo hoje!",
    bgClass: "bg-slate-50 border-slate-200 text-slate-900",
  },
  {
    id: "determinado",
    name: "Determinado (Iniciar Módulo Avançado)",
    triggerType: "Foco Acadêmico",
    imageUrl: "https://ik.imagekit.io/mdsiwq57o/CursaQI/accoes/determinado.png",
    defaultTitle: "Módulo Avançado Iniciado!",
    defaultMessage:
      "Você acaba de iniciar um módulo prático avançado.",
    bgClass: "bg-slate-50 border-slate-200 text-slate-900",
  },
  {
    id: "duvidando",
    name: "Duvidando (Acesso à Central)",
    triggerType: "Chamado de Dúvidas / FAQ",
    imageUrl: "https://ik.imagekit.io/mdsiwq57o/CursaQI/accoes/duvidando.png",
    defaultTitle: "Centro de Apoio Aberto",
    defaultMessage:
      "Responderemos ao seu chamado no menor tempo possível.",
    bgClass: "bg-slate-50 border-slate-200 text-slate-900",
  },
  {
    id: "esgotado",
    name: "Esgotado (Alerta de Descanso)",
    triggerType: "Fadiga Preventiva",
    imageUrl: "https://ik.imagekit.io/mdsiwq57o/CursaQI/accoes/esgotado.png",
    defaultTitle: "Pausa Recomendada",
    defaultMessage:
      "Faça um intervalo de 10 minutos para descansar a vista.",
    bgClass: "bg-slate-50 border-slate-200 text-slate-900",
  },
  {
    id: "estressado",
    name: "Estressado (Aviso de Falha Técnica)",
    triggerType: "Alerta do Sistema",
    imageUrl: "https://ik.imagekit.io/mdsiwq57o/CursaQI/accoes/estressado.png",
    defaultTitle: "Aviso Técnico",
    defaultMessage:
      "O fluxo de reprodução de vídeos encontra-se operacional.",
    bgClass: "bg-slate-50 border-slate-200 text-slate-900",
  },
  {
    id: "estudando",
    name: "Estudando (Novo Material)",
    triggerType: "Material Desbloqueado",
    imageUrl: "https://ik.imagekit.io/mdsiwq57o/CursaQI/accoes/estudando.png",
    defaultTitle: "Material Didático PDF Disponível",
    defaultMessage:
      "Um novo material de leitura em PDF foi adicionado ao seu curso.",
    bgClass: "bg-slate-50 border-slate-200 text-slate-900",
  },
  {
    id: "meditando",
    name: "Meditando (Conclusão de Aula com Foco)",
    triggerType: "Consolidação de Estudos",
    imageUrl: "https://ik.imagekit.io/mdsiwq57o/CursaQI/accoes/meditando.png",
    defaultTitle: "Aula Concluída!",
    defaultMessage: "Parabéns por concluir mais uma etapa de estudo hoje.",
    bgClass: "bg-slate-50 border-slate-200 text-slate-900",
  },
  {
    id: "orgulhoso",
    name: "Orgulhoso (Emissão de Certificado)",
    triggerType: "Parabéns / Formatura",
    imageUrl: "https://ik.imagekit.io/mdsiwq57o/CursaQI/accoes/orgulhoso.png",
    defaultTitle: "Certificado de Participação Disponível!",
    defaultMessage:
      "Você superou o aproveitamento mínimo de 80% e já pode emitir seu certificado.",
    bgClass: "bg-slate-50 border-slate-200 text-slate-900",
  },
  {
    id: "pintando",
    name: "Pintando (Submeter Exercício)",
    triggerType: "Avaliação Prática",
    imageUrl: "https://ik.imagekit.io/mdsiwq57o/CursaQI/accoes/pintando.png",
    defaultTitle: "Exercício Submetido",
    defaultMessage: "Sua resposta prática foi registada com sucesso.",
    bgClass: "bg-slate-50 border-slate-200 text-slate-900",
  },
  {
    id: "preso",
    name: "Preso (Bloqueio de Conteúdo)",
    triggerType: "Aviso de Monetização",
    imageUrl: "https://ik.imagekit.io/mdsiwq57o/CursaQI/accoes/preso.png",
    defaultTitle: "Conteúdo Reservado",
    defaultMessage:
      "Ative o Plano Premium no seu Perfil para desbloquear todos os recursos.",
    bgClass: "bg-slate-50 border-slate-200 text-slate-900",
  },
  {
    id: "raiva",
    name: "Raiva (Cancelamento de Chamada)",
    triggerType: "Aviso Operacional",
    imageUrl: "https://ik.imagekit.io/mdsiwq57o/CursaQI/accoes/raiva.png",
    defaultTitle: "Reagendamento de Apoio",
    defaultMessage: "Pode reagendar o seu horário de suporte sem custos.",
    bgClass: "bg-slate-50 border-slate-200 text-slate-900",
  },
  {
    id: "sono",
    name: "Sono (Manutenção Tarde da Noite)",
    triggerType: "Higiene da Mente",
    imageUrl: "https://ik.imagekit.io/mdsiwq57o/CursaQI/accoes/sono.png",
    defaultTitle: "Descanso Recomendado",
    defaultMessage:
      "Guarde o seu progresso e descanse para consolidar o aprendizado.",
    bgClass: "bg-slate-50 border-slate-100 text-slate-900",
  },
  {
    id: "tomando_cafe",
    name: "Tomando Café (Upgrade VIP)",
    triggerType: "Estatuto Premium",
    imageUrl: "https://ik.imagekit.io/mdsiwq57o/CursaQI/accoes/tomando_cafe.png",
    defaultTitle: "Parabéns pelo Upgrade de Plano!",
    defaultMessage: "Sua assinatura CursaQi Premium foi ativada.",
    bgClass: "bg-slate-50 border-slate-200 text-slate-900",
  },
];

interface NotificationCenterProps {
  notifications: PlatformNotification[];
  onTriggerNotification: (type: string, title?: string, message?: string) => void;
  onClearNotifications: () => void;
  onMarkAllRead: () => void;
  isOpen: boolean;
  onClose: () => void;
  onEnablePush: () => void;
  pushStatus: "idle" | "enabled" | "denied" | "error";
}

export default function NotificationCenter({
  notifications,
  onClearNotifications,
  onMarkAllRead,
  isOpen,
  onClose,
  onEnablePush,
  pushStatus,
}: NotificationCenterProps) {
  const unreadCount = notifications.filter((n) => !n.read).length;

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/70 font-sans"
      id="notification-dialog-underlay"
    >
      <div className="absolute inset-0" onClick={onClose} />

      <div
        className="relative w-full max-w-md bg-white h-screen shadow-2xl flex flex-col border-l border-slate-200"
        id="notification-drawer-content"
      >
        {/* Header */}
        <div
          className="px-6 py-4 bg-[#0a2540] border-b border-slate-800 text-white flex items-center justify-between"
          id="notification-drawer-header"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#0d9488] text-white flex items-center justify-center">
              <Bell className="w-4 h-4 fill-current" />
            </div>
            <span className="font-display font-bold text-base text-white">
              Notificações
            </span>
            {unreadCount > 0 && (
              <span className="bg-[#0d9488] text-white text-xs font-bold px-2.5 py-0.5 rounded-full">
                {unreadCount} novas
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 bg-slate-800 hover:bg-rose-700 text-white rounded-xl transition-colors cursor-pointer"
            id="notification-close-btn"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Area */}
        <div
          className="flex-1 overflow-y-auto p-5 bg-[#f1f5f9]"
          id="notification-scroll-container"
        >
          <button
            type="button"
            onClick={onEnablePush}
            disabled={pushStatus === "enabled"}
            aria-live="polite"
            className="w-full mb-4 inline-flex items-center justify-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-xs font-bold text-teal-900 disabled:opacity-70"
          >
            <BellRing className="h-4 w-4" />
            {pushStatus === "enabled"
              ? "Notificações push ativadas"
              : pushStatus === "denied"
                ? "Permissão bloqueada — ajuste no navegador"
                : pushStatus === "error"
                  ? "Falha ao ativar — tente novamente"
                  : "Ativar notificações push"}
          </button>

          <div className="space-y-4" id="notifications-list-block">
            {notifications.length > 0 && (
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 text-xs text-slate-600">
                <span className="font-semibold">Recentes</span>
                <div className="flex gap-3">
                  <button
                    onClick={onMarkAllRead}
                    className="inline-flex items-center gap-1 text-[#0d9488] hover:underline font-bold cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Marcar lidas
                  </button>
                  <button
                    onClick={onClearNotifications}
                    className="inline-flex items-center gap-1 text-rose-700 hover:underline font-bold cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Limpar
                  </button>
                </div>
              </div>
            )}

            {notifications.length === 0 ? (
              <div
                className="py-16 text-center space-y-2.5 bg-white border border-slate-200 rounded-2xl p-6"
                id="notify-history-empty"
              >
                <div className="w-12 h-12 rounded-2xl bg-slate-100 text-[#0a2540] flex items-center justify-center mx-auto">
                  <Bell className="w-5 h-5" />
                </div>
                <div className="space-y-1 text-center">
                  <h4 className="font-bold text-[#0a2540] text-sm">
                    Sem notificações de momento
                  </h4>
                  <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
                    Novas atualizações sobre as suas aulas e certificados aparecerão aqui.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-3" id="history-items-container">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`relative flex items-start gap-3.5 p-4 border rounded-2xl bg-white transition-colors ${
                      !n.read ? "border-[#0d9488]" : "border-slate-200"
                    }`}
                    id={`notify-item-${n.id}`}
                  >
                    <div className="w-8 h-8 rounded-xl bg-teal-50 text-[#0d9488] flex items-center justify-center shrink-0 mt-0.5">
                      <Bell className="w-4 h-4 fill-current" />
                    </div>
                    <div className="flex-1 space-y-1 text-left min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-sans font-bold text-[#0a2540] text-xs sm:text-sm leading-snug truncate">
                          {n.title}
                        </h4>
                        <span className="text-[11px] text-slate-400 shrink-0">
                          {n.timestamp}
                        </span>
                      </div>
                      <p className="text-slate-600 text-xs leading-relaxed">{n.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
