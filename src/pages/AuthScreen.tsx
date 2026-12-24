import React, { useState, useEffect } from "react";
import { Eye, EyeOff, ArrowLeft, Lock, Mail, User, Phone, MapPin, Chrome } from "lucide-react";
import { UserProfile } from "../types";
import { authSignIn, authSignInWithGoogle, authSignUp } from "../supabase";

interface AuthScreenProps {
  onLoginSuccess: (user: UserProfile) => void;
  onRegisterSuccess: (newUser: UserProfile) => void;
  onCancel: () => void;
  initialMode?: "login" | "register";
}

export default function AuthScreen({
  onLoginSuccess,
  onRegisterSuccess,
  onCancel,
  initialMode = "login",
}: AuthScreenProps) {
  const [authMode, setAuthMode] = useState<"login" | "register">(initialMode);

  useEffect(() => {
    setAuthMode(initialMode);
  }, [initialMode]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [address, setAddress] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setErrorMsg("");
    setLoading(true);
    try {
      await authSignInWithGoogle();
    } catch (err: any) {
      setErrorMsg(err.message || "Não foi possível iniciar sessão com o Google.");
      setLoading(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    if (!email.trim() || !password.trim()) {
      setErrorMsg("O endereço de e-mail e a palavra-passe são obrigatórios.");
      setLoading(false);
      return;
    }

    try {
      const matchedUser = await authSignIn(email.trim(), password);
      if (!matchedUser) {
        setErrorMsg("Credenciais incorretas ou conta não encontrada.");
        setLoading(false);
        return;
      }

      setSuccessMsg("Sessão iniciada com sucesso.");
      setTimeout(() => {
        onLoginSuccess(matchedUser);
      }, 300);
    } catch (err: any) {
      setErrorMsg(err.message || "Erro ao iniciar sessão. Verifique os seus dados.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setLoading(true);

    if (
      !fullName.trim() ||
      !email.trim() ||
      !whatsapp.trim() ||
      !address.trim() ||
      !password.trim()
    ) {
      setErrorMsg("Preencha todos os campos obrigatórios.");
      setLoading(false);
      return;
    }

    try {
      const newUser = await authSignUp(
        email.trim(),
        password,
        fullName.trim(),
        whatsapp.trim(),
        address.trim()
      );

      if (newUser) {
        onRegisterSuccess(newUser);
        setSuccessMsg("Conta criada com sucesso! Inicie a sua sessão abaixo.");

        setTimeout(() => {
          setAuthMode("login");
          setPassword("");
          setSuccessMsg("");
        }, 1500);
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Erro ao criar conta. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="w-full bg-[#f8fafc] flex items-center justify-center font-sans py-10 px-4 min-h-screen"
      id="auth-screen-root"
    >
      <div
        className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"
        id="auth-box-container"
      >
        {/* Solid Header */}
        <div className="bg-[#0a2540] text-white text-left p-6 sm:p-7" id="auth-banner">
          <div className="flex items-center gap-3 mb-4">
            <img
              src="https://ik.imagekit.io/mdsiwq57o/CursaQI/Logotipo.png"
              alt="CUrsaQi"
              className="h-9 w-9 rounded-xl object-cover bg-white p-0.5"
              referrerPolicy="no-referrer"
            />
            <span className="font-display font-bold text-base text-white">
              CUrsaQi
            </span>
          </div>

          <h2
            className="font-display font-bold text-2xl tracking-tight text-white"
            id="auth-banner-title"
          >
            {authMode === "login"
              ? "Entrar na sua conta"
              : "Criar conta gratuita"}
          </h2>
          <p className="text-xs text-slate-300 mt-1.5 font-sans leading-relaxed">
            {authMode === "login"
              ? "Introduza os seus dados para aceder às suas aulas e certificados."
              : "Preencha os seus dados para começar a estudar hoje mesmo."}
          </p>

          {/* Mode Switcher Tabs */}
          <div className="grid grid-cols-2 gap-2 bg-[#071a2e] p-1.5 rounded-xl mt-5 border border-slate-800">
            <button
              type="button"
              onClick={() => {
                setAuthMode("login");
                setErrorMsg("");
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                authMode === "login"
                  ? "bg-[#0d9488] text-white"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode("register");
                setErrorMsg("");
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                authMode === "register"
                  ? "bg-[#0d9488] text-white"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Criar Conta
            </button>
          </div>
        </div>

        {/* Form Content */}
        <div className="p-6 sm:p-7" id="auth-form-wrapper">
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full mb-5 inline-flex items-center justify-center gap-2.5 border border-slate-300 bg-white hover:bg-slate-50 text-[#0a2540] text-xs font-bold py-3 rounded-xl transition-colors disabled:opacity-50"
          >
            <Chrome className="h-4 w-4 text-[#0d9488]" />
            <span>{authMode === "login" ? "Entrar" : "Criar conta"} com Google</span>
          </button>

          <div className="flex items-center gap-3 mb-5 text-[10px] uppercase tracking-wider text-slate-400">
            <span className="h-px flex-1 bg-slate-200" />
            <span>ou use o formulário</span>
            <span className="h-px flex-1 bg-slate-200" />
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold rounded-xl mb-5 text-left"
            >
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              aria-live="polite"
              className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-xl mb-5 text-left"
            >
              {successMsg}
            </div>
          )}

          {authMode === "login" ? (
            <form
              onSubmit={handleLoginSubmit}
              className="space-y-4 text-left"
              id="login-flow-form"
            >
              <div className="flex flex-col space-y-1.5">
                <label
                  className="text-xs font-semibold text-[#0a2540]"
                  htmlFor="login-email"
                >
                  E-mail
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    placeholder="exemplo@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#f8fafc] border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-hidden focus:border-[#0a2540] text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-col space-y-1.5">
                <label
                  className="text-xs font-semibold text-[#0a2540]"
                  htmlFor="login-password"
                >
                  Palavra-passe
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Digite a sua palavra-passe"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2.5 bg-[#f8fafc] border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-hidden focus:border-[#0a2540] text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-semibold py-3.5 px-6 rounded-xl transition-colors cursor-pointer disabled:opacity-50 mt-2"
                id="login-btn-action"
              >
                {loading ? "A entrar..." : "Entrar na Plataforma"}
              </button>

              <div
                className="pt-4 border-t border-slate-100 text-center text-xs text-slate-600"
                id="login-helper-buttons"
              >
                Ainda não tem conta?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("register");
                    setErrorMsg("");
                  }}
                  className="font-bold text-[#0d9488] hover:underline cursor-pointer"
                >
                  Criar conta gratuita
                </button>
              </div>
            </form>
          ) : (
            <form
              onSubmit={handleRegisterSubmit}
              className="space-y-3.5 text-left"
              id="signup-flow-form"
            >
              <div className="flex flex-col space-y-1">
                <label
                  className="text-xs font-semibold text-[#0a2540]"
                  htmlFor="reg-fullname"
                >
                  Nome completo (como sairá no certificado)
                </label>
                <div className="relative">
                  <User className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="reg-fullname"
                    type="text"
                    required
                    placeholder="Ex.: João Manuel Silva"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#f8fafc] border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-hidden focus:border-[#0a2540] text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-col space-y-1">
                <label
                  className="text-xs font-semibold text-[#0a2540]"
                  htmlFor="reg-email"
                >
                  E-mail
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="reg-email"
                    type="email"
                    required
                    placeholder="exemplo@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#f8fafc] border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-hidden focus:border-[#0a2540] text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-col space-y-1">
                <label
                  className="text-xs font-semibold text-[#0a2540]"
                  htmlFor="reg-whatsapp"
                >
                  WhatsApp
                </label>
                <div className="relative">
                  <Phone className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="reg-whatsapp"
                    type="text"
                    required
                    placeholder="+258 84 000 0000"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#f8fafc] border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-hidden focus:border-[#0a2540] text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-col space-y-1">
                <label
                  className="text-xs font-semibold text-[#0a2540]"
                  htmlFor="reg-address"
                >
                  Morada (Cidade e Bairro)
                </label>
                <div className="relative">
                  <MapPin className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="reg-address"
                    type="text"
                    required
                    placeholder="Ex.: Maputo, Bairro Central"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#f8fafc] border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-hidden focus:border-[#0a2540] text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-col space-y-1">
                <label
                  className="text-xs font-semibold text-[#0a2540]"
                  htmlFor="reg-password"
                >
                  Palavra-passe
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="reg-password"
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Mínimo de 6 caracteres"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2.5 bg-[#f8fafc] border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-hidden focus:border-[#0a2540] text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-semibold py-3.5 px-6 rounded-xl transition-colors cursor-pointer disabled:opacity-50 mt-2"
                id="signup-btn-action"
              >
                {loading ? "A criar conta..." : "Criar Conta Gratuita"}
              </button>

              <div
                className="pt-4 border-t border-slate-100 text-center text-xs text-slate-600"
                id="signup-helper-buttons"
              >
                Já tem uma conta?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("login");
                    setErrorMsg("");
                  }}
                  className="font-bold text-[#0d9488] hover:underline cursor-pointer"
                >
                  Entrar
                </button>
              </div>
            </form>
          )}

          <div className="mt-5 text-center">
            <button
              onClick={onCancel}
              className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-[#0a2540] font-semibold cursor-pointer"
              id="auth-cancel-btn"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Voltar à página inicial</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
