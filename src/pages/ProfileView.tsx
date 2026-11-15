import React, { useState, useRef } from "react";
import {
  Save,
  ShieldCheck,
  Sparkles,
  Clock,
  CheckCircle2,
  Camera,
  Loader2,
  AlertCircle,
  User,
  Phone,
  MapPin,
  Lock,
} from "lucide-react";
import { UserProfile } from "../types";
import { supabase, dbUploadUserAvatar } from "../supabase";

interface ProfileViewProps {
  user: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
  onLogout: () => void;
  onSubscribePremium: () => void;
}

export default function ProfileView({
  user,
  onUpdateProfile,
  onSubscribePremium,
}: ProfileViewProps) {
  const [fullName, setFullName] = useState(user.fullName);
  const [whatsapp, setWhatsapp] = useState(user.whatsapp);
  const [address, setAddress] = useState(user.address);
  const [password, setPassword] = useState("");
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl || "");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMsg("Por favor selecione um ficheiro de imagem válido (PNG, JPG ou WEBP).");
      return;
    }

    setUploadingAvatar(true);
    setErrorMsg("");

    try {
      const uploadedUrl = await dbUploadUserAvatar(file, user.id);
      if (uploadedUrl) {
        setAvatarUrl(uploadedUrl);
        const updatedUser: UserProfile = {
          ...user,
          avatarUrl: uploadedUrl,
        };
        onUpdateProfile(updatedUser);
        setSuccessMsg("Foto de perfil atualizada com sucesso!");
        setTimeout(() => setSuccessMsg(""), 4000);
      } else {
        setErrorMsg("Não foi possível carregar a imagem. Tente novamente.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Erro ao carregar a foto de perfil.");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setLoading(true);

    if (!fullName.trim() || !whatsapp.trim() || !address.trim()) {
      setErrorMsg("Nome completo, WhatsApp e morada são de preenchimento obrigatório.");
      setLoading(false);
      return;
    }

    try {
      if (password.trim()) {
        const { error: pwdError } = await supabase.auth.updateUser({
          password: password.trim(),
        });
        if (pwdError) {
          setErrorMsg(`Erro ao atualizar palavra-passe: ${pwdError.message}`);
          setLoading(false);
          return;
        }
      }

      const updatedUser: UserProfile = {
        ...user,
        fullName: fullName.trim(),
        whatsapp: whatsapp.trim(),
        address: address.trim(),
        avatarUrl: avatarUrl || user.avatarUrl,
      };

      onUpdateProfile(updatedUser);
      setSuccessMsg("Os seus dados foram guardados com sucesso.");
      setPassword("");
      setTimeout(() => {
        setSuccessMsg("");
      }, 4500);
    } catch (err: any) {
      setErrorMsg(err.message || "Erro ao atualizar perfil.");
    } finally {
      setLoading(false);
    }
  };

  const answersTrack = user.quizAnswersTrack || {};
  const trackEntries = Object.values(answersTrack);
  const totalAnswers = trackEntries.length;
  const correctCount = trackEntries.filter((a) => a.isCorrect).length;
  const incorrectCount = totalAnswers - correctCount;
  const successPercentage = totalAnswers > 0 ? Math.round((correctCount / totalAnswers) * 100) : 0;

  return (
    <div
      className="w-full bg-[#f1f5f9] font-sans min-h-screen py-8 px-4 sm:px-6 lg:px-8"
      id="profile-view-tab"
    >
      <div className="w-full max-w-5xl mx-auto space-y-6" id="profile-view-wrapper">
        {/* Profile Header Card */}
        <div
          className="bg-white border border-slate-200 p-6 sm:p-8 rounded-2xl text-left shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-6"
          id="profile-jumbo-card"
        >
          <div className="flex items-center gap-5" id="profile-avatar-combo">
            <div className="relative group shrink-0">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleAvatarFileChange}
                accept="image/*"
                className="hidden"
                id="user-avatar-upload-input"
              />

              <div
                onClick={() => fileInputRef.current?.click()}
                className="w-20 h-20 bg-[#0a2540] border border-slate-200 text-white font-bold text-2xl flex items-center justify-center rounded-2xl overflow-hidden cursor-pointer relative"
                title="Clique para alterar a foto de perfil"
              >
                {avatarUrl ? (
                  <img src={avatarUrl} alt={fullName} className="w-full h-full object-cover" />
                ) : (
                  fullName.slice(0, 2).toUpperCase() || "AL"
                )}

                <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-[10px] font-bold">
                  {uploadingAvatar ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <>
                      <Camera className="h-5 w-5 mb-0.5" />
                      <span>Alterar</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display font-bold text-2xl text-[#0a2540] tracking-tight">
                  {fullName}
                </h1>
                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full border ${
                    user.planType === "pago"
                      ? "bg-amber-50 text-amber-900 border-amber-200"
                      : "bg-slate-100 text-slate-700 border-slate-200"
                  }`}
                >
                  Plano {user.planType === "pago" ? "Premium" : "Gratuito"}
                </span>
              </div>
              <p className="text-sm text-slate-500">{user.email}</p>
            </div>
          </div>

          <div className="flex items-center">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingAvatar}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0a2540] text-xs font-bold transition-colors border border-slate-200 cursor-pointer"
            >
              <Camera className="h-4 w-4 text-[#0d9488]" />
              <span>{uploadingAvatar ? "A carregar..." : "Alterar fotografia"}</span>
            </button>
          </div>
        </div>

        {/* Form + Right Column */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" id="profile-grid">
          {/* Left: Personal Info Form */}
          <div
            className="lg:col-span-7 bg-white border border-slate-200 p-6 sm:p-8 rounded-2xl text-left shadow-sm space-y-6"
            id="profile-form-block"
          >
            <div className="border-b border-slate-200 pb-4">
              <h2 className="font-display font-bold text-lg text-[#0a2540]">
                Dados Pessoais e de Acesso
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Mantenha os seus dados atualizados para a emissão de certificados e envio postal.
              </p>
            </div>

            {successMsg && (
              <div
                className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold rounded-xl flex items-center gap-2.5"
                id="profile-success-box"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div
                className="p-4 bg-rose-50 border border-rose-200 text-rose-900 text-xs font-semibold rounded-xl flex items-center gap-2.5"
                id="profile-error-box"
              >
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-4" id="profile-inner-html-form">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-600 block" htmlFor="prof-f-email">
                  E-mail da conta (inalterável)
                </label>
                <input
                  id="prof-f-email"
                  type="email"
                  disabled
                  value={user.email}
                  className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 text-slate-500 rounded-xl text-sm select-none cursor-not-allowed"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block" htmlFor="prof-f-name">
                  Nome completo (como constará no certificado)
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="prof-f-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 focus:bg-white focus:outline-none focus:border-[#0a2540] rounded-xl text-sm font-medium text-slate-900"
                    placeholder="Seu nome completo"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block" htmlFor="prof-f-whatsapp">
                  Número de WhatsApp / Telefone
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="prof-f-whatsapp"
                    type="text"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 focus:bg-white focus:outline-none focus:border-[#0a2540] rounded-xl text-sm text-slate-900"
                    placeholder="Ex.: +258 84 000 0000"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block" htmlFor="prof-f-address">
                  Morada física para envio de certificado impresso
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="prof-f-address"
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 focus:bg-white focus:outline-none focus:border-[#0a2540] rounded-xl text-sm text-slate-900"
                    placeholder="Bairro, Rua, Cidade / Província"
                  />
                </div>
                <span className="text-xs text-slate-500 block pt-0.5">
                  Utilizamos este endereço para enviar gratuitamente o seu certificado físico de participação após concluir um curso.
                </span>
              </div>

              <div className="space-y-1.5 pt-1">
                <label className="text-xs font-bold text-slate-700 block" htmlFor="prof-f-password">
                  Nova palavra-passe (deixe em branco para manter a atual)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="prof-f-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 focus:bg-white focus:outline-none focus:border-[#0a2540] rounded-xl text-sm text-slate-900"
                    placeholder="Nova palavra-passe"
                  />
                </div>
              </div>

              <div className="border-t border-slate-200 pt-5">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#0a2540] hover:bg-[#163a5f] text-white text-sm font-bold py-3 px-6 rounded-xl cursor-pointer transition-colors shadow-sm disabled:opacity-50"
                  id="profile-save-btn"
                >
                  <Save className="h-4 w-4" />
                  <span>{loading ? "A guardar alterações..." : "Guardar alterações"}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Right: Plan & Performance Stats */}
          <div className="lg:col-span-5 space-y-6 text-left" id="profile-extras-block">
            {/* Plan Card */}
            <div
              className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-4"
              id="plan-selection-card"
            >
              {user.planType === "pago" ? (
                <div className="space-y-4" id="premium-status-info">
                  <div className="flex items-center gap-3 pb-3 border-b border-slate-200">
                    <div className="w-10 h-10 bg-amber-500 rounded-xl text-white flex items-center justify-center shrink-0">
                      <Sparkles className="h-5 w-5 fill-current" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-base text-[#0a2540]">
                        Assinatura Premium Ativa
                      </h3>
                      <p className="text-xs text-slate-500">90 dias de acesso completo</p>
                    </div>
                  </div>

                  <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl text-xs text-emerald-950 space-y-3">
                    <p className="leading-relaxed">
                      O seu acesso Premium está ativo. Tem acesso livre a todos os vídeos, apostilas PDF e materiais complementares da plataforma.
                    </p>
                    <div className="pt-2.5 border-t border-emerald-200 flex justify-between items-center text-xs font-semibold">
                      <div className="flex items-center gap-1.5 text-emerald-900">
                        <Clock className="h-3.5 w-3.5 text-emerald-700" />
                        <span>
                          Válido até:{" "}
                          {user.premiumExpiresAt
                            ? new Date(user.premiumExpiresAt).toLocaleDateString("pt-PT")
                            : "-"}
                        </span>
                      </div>
                      <span className="bg-emerald-600 text-white px-2.5 py-0.5 rounded-full text-[11px] font-bold">
                        {user.premiumExpiresAt
                          ? `${Math.max(
                              0,
                              Math.ceil(
                                (new Date(user.premiumExpiresAt).getTime() -
                                  new Date().getTime()) /
                                  (1000 * 60 * 60 * 24)
                              )
                            )} dias`
                          : "Ativo"}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4" id="premium-upgrade-cta">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#0d9488] text-white flex items-center justify-center shrink-0">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-base text-[#0a2540]">
                        Acesso Premium CursaQi
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed mt-1">
                        Desbloqueie todos os cursos pagos, materiais didáticos em PDF e acompanhamento prioritário.
                      </p>
                    </div>
                  </div>

                  <div className="border border-slate-200 p-4 rounded-xl space-y-3 bg-slate-50 text-xs">
                    <div className="flex justify-between items-center border-b border-slate-200 pb-2.5">
                      <span className="font-semibold text-slate-600">Duração do acesso</span>
                      <span className="font-bold text-[#0a2540] bg-white px-2.5 py-1 border border-slate-200 rounded-lg">
                        90 Dias
                      </span>
                    </div>
                    <div className="flex justify-between items-center border-b border-slate-200 pb-2.5">
                      <span className="font-semibold text-slate-600">Taxa única</span>
                      <span className="font-extrabold text-[#0d9488] text-base">1.799 MT</span>
                    </div>

                    <div className="space-y-2 pt-1 text-xs text-slate-700">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-[#0d9488] shrink-0" />
                        <span>Acesso completo a todas as videoaulas</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-[#0d9488] shrink-0" />
                        <span>Download de todos os manuais em PDF</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-[#0d9488] shrink-0" />
                        <span>Suporte direto prioritário com o formador</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onSubscribePremium}
                    className="w-full inline-flex items-center justify-center gap-2 bg-[#0d9488] hover:bg-[#0f766e] text-white text-sm font-bold py-3 px-6 rounded-xl cursor-pointer transition-colors shadow-sm"
                    id="profile-subscribe-btn"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>Ativar Plano Premium</span>
                  </button>
                </div>
              )}
            </div>

            {/* Quiz Performance Card */}
            <div
              className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-4"
              id="quiz-analytics-card"
            >
              <div>
                <h3 className="font-display font-bold text-base text-[#0a2540]">
                  Desempenho nos Questionários
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Resumo das suas respostas nos exercícios das aulas
                </p>
              </div>

              {totalAnswers === 0 ? (
                <div
                  className="p-5 bg-slate-50 border border-slate-200 rounded-xl text-center text-xs text-slate-500"
                  id="analytics-empty"
                >
                  Ainda não respondeu a questionários nos seus cursos.
                </div>
              ) : (
                <div className="space-y-4" id="analytics-stats-panel">
                  <div className="space-y-2" id="mini-chart">
                    <div className="flex justify-between text-xs font-bold text-[#0a2540]">
                      <span>Taxa de acerto: {successPercentage}%</span>
                      <span className="text-slate-500">{totalAnswers} respondidas</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="bg-[#0d9488] h-full rounded-full transition-all duration-300"
                        style={{ width: `${successPercentage}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3" id="performance-small-widgets">
                    <div
                      className="bg-emerald-50 border border-emerald-200 p-3.5 rounded-xl flex items-center justify-between"
                      id="widget-correct"
                    >
                      <div className="text-left">
                        <span className="text-xs font-semibold text-emerald-800 block">
                          Corretas
                        </span>
                        <div className="text-xl font-extrabold text-emerald-900 mt-0.5">
                          {correctCount}
                        </div>
                      </div>
                      <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0" />
                    </div>

                    <div
                      className="bg-rose-50 border border-rose-200 p-3.5 rounded-xl flex items-center justify-between"
                      id="widget-incorrect"
                    >
                      <div className="text-left">
                        <span className="text-xs font-semibold text-rose-800 block">
                          Incorretas
                        </span>
                        <div className="text-xl font-extrabold text-rose-900 mt-0.5">
                          {incorrectCount}
                        </div>
                      </div>
                      <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
