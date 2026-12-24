import React, { useState } from "react";
import {
  Home,
  BookOpen,
  Users,
  Info,
  History,
  Award,
  CreditCard,
  User,
  Bell,
  Heart,
  Share2,
  Shield,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { UserProfile } from "../types";

interface SidebarProps {
  currentView: string;
  onViewChange: (view: string) => void;
  wishlistCount: number;
  currentUser: UserProfile | null;
  isAdmin?: boolean;
  onLoginClick?: () => void;
  onRegisterClick?: () => void;
  onLogout?: () => void;
  unreadNotificationsCount?: number;
  onNotificationToggle?: () => void;
  onShareSite?: () => void;
}

export default function Sidebar({
  currentView,
  onViewChange,
  wishlistCount,
  currentUser,
  isAdmin = false,
  onLoginClick,
  onRegisterClick,
  onLogout,
  unreadNotificationsCount = 0,
  onNotificationToggle,
  onShareSite,
}: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (view: string) => {
    onViewChange(view);
    setMobileOpen(false);
  };

  const navItems = [
    {
      id: "home",
      label: "Início",
      icon: Home,
      active: currentView === "home" || currentView === "dashboard",
    },
    {
      id: "courses",
      label: "Catálogo de Cursos",
      icon: BookOpen,
      active: currentView === "courses",
    },
    {
      id: "community",
      label: "Comunidade",
      icon: Users,
      active: currentView === "community",
    },
    {
      id: "about",
      label: "Sobre o Formador",
      icon: Info,
      active: currentView === "about",
    },
    {
      id: "history",
      label: "Histórico de Estudos",
      icon: History,
      active: currentView === "history",
    },
    ...(currentUser
      ? [
          {
            id: "certificates",
            label: "Meus Certificados",
            icon: Award,
            active: currentView === "certificates",
          },
          {
            id: "payments",
            label: "Meus Pagamentos",
            icon: CreditCard,
            active: currentView === "payments",
          },
          {
            id: "profile",
            label: "Meu Perfil",
            icon: User,
            active: currentView === "profile",
          },
        ]
      : []),
  ];

  return (
    <>
      {/* Mobile Top Bar */}
      <div
        className="lg:hidden fixed top-0 inset-x-0 bg-[#0a2540] text-white h-16 px-4 flex items-center justify-between z-40 border-b border-slate-800"
        id="cursaqi-mobile-bar"
      >
        <button
          onClick={() => handleNavClick("home")}
          className="flex items-center gap-3 cursor-pointer text-left"
        >
          <img
            src="https://ik.imagekit.io/mdsiwq57o/CursaQI/Logotipo.png"
            alt="CursaQi"
            className="h-9 w-9 rounded-xl object-cover border border-slate-700 bg-white"
            referrerPolicy="no-referrer"
          />
          <div>
            <span className="font-display font-bold text-base text-white block leading-none">
              CursaQi
            </span>
            <span className="text-[11px] text-slate-300 block mt-0.5">
              Cursos de Informática
            </span>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={onNotificationToggle}
            className="relative p-2.5 bg-[#103459] hover:bg-[#0d9488] text-white rounded-xl transition-colors cursor-pointer"
            aria-label="Notificações"
          >
            <Bell className="h-5 w-5 fill-current" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {unreadNotificationsCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2.5 bg-[#0d9488] hover:bg-[#0f766e] text-white rounded-xl transition-colors cursor-pointer"
            aria-label="Alternar Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-slate-950/70 z-45"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-[#0a2540] text-white flex flex-col justify-between border-r border-slate-800 transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
        id="cursaqi-app-sidebar"
      >
        {/* Brand Header */}
        <div className="p-5 border-b border-slate-800">
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={() => handleNavClick("home")}
              className="flex items-center gap-3 text-left cursor-pointer"
            >
              <img
                src="https://ik.imagekit.io/mdsiwq57o/CursaQI/Logotipo.png"
                alt="CursaQi"
                className="h-11 w-11 rounded-xl object-cover border border-slate-700 bg-white shrink-0"
                referrerPolicy="no-referrer"
              />
              <div className="flex flex-col">
                <span className="font-display font-bold text-lg text-white leading-none">
                  CursaQi
                </span>
                <span className="text-xs text-slate-300 mt-1">
                  Ensino de Informática
                </span>
              </div>
            </button>

            <button
              onClick={() => setMobileOpen(false)}
              className="lg:hidden p-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6">
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium transition-colors cursor-pointer text-left ${
                    item.active
                      ? "bg-[#0d9488] text-white font-semibold shadow-xs"
                      : "text-slate-200 hover:bg-[#103459] hover:text-white"
                  }`}
                >
                  <Icon className="h-4.5 w-4.5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Student Quick Actions */}
          <div className="pt-4 border-t border-slate-800 space-y-1.5">
            <button
              onClick={() => {
                if (onNotificationToggle) onNotificationToggle();
                setMobileOpen(false);
              }}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-200 bg-[#103459] hover:bg-[#164370] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <Bell className="h-4 w-4 text-[#2dd4bf] fill-current" />
                <span>Notificações</span>
              </div>
              {unreadNotificationsCount > 0 && (
                <span className="text-[11px] font-bold bg-rose-600 text-white px-2 py-0.5 rounded-full">
                  {unreadNotificationsCount}
                </span>
              )}
            </button>

            <button
              onClick={() => handleNavClick("courses")}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-200 bg-[#103459] hover:bg-[#164370] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <Heart className="h-4 w-4 text-rose-400 fill-current" />
                <span>Cursos Guardados</span>
              </div>
              <span className="text-[11px] font-bold bg-[#0a2540] text-slate-200 px-2 py-0.5 rounded-full">
                {wishlistCount}
              </span>
            </button>

            {onShareSite && (
              <button
                onClick={() => {
                  onShareSite();
                  setMobileOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-200 bg-[#103459] hover:bg-[#164370] transition-colors cursor-pointer"
              >
                <Share2 className="h-4 w-4 text-[#2dd4bf]" />
                <span>Partilhar Plataforma</span>
              </button>
            )}

            {isAdmin && (
              <button
                onClick={() => handleNavClick(currentView === "admin" ? "home" : "admin")}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer mt-2 ${
                  currentView === "admin"
                    ? "bg-amber-600 text-white"
                    : "bg-amber-500 text-[#0a2540] hover:bg-amber-400"
                }`}
              >
                <Shield className="h-4 w-4 fill-current" />
                <span>{currentView === "admin" ? "Fechar Administração" : "Painel Admin"}</span>
              </button>
            )}
          </div>
        </div>

        {/* Bottom User Profile Area */}
        <div className="p-4 border-t border-slate-800 bg-[#071a2e]">
          {currentUser ? (
            <div className="space-y-3">
              <div
                onClick={() => handleNavClick("profile")}
                className="flex items-center gap-3 p-2.5 rounded-xl bg-[#0a2540] border border-slate-800 hover:border-[#0d9488] cursor-pointer transition-colors"
                title="Abrir Meu Perfil"
              >
                {currentUser.avatarUrl ? (
                  <img
                    src={currentUser.avatarUrl}
                    alt={currentUser.fullName || "Perfil"}
                    className="w-10 h-10 rounded-full object-cover border border-[#0d9488] shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-[#0d9488] text-white flex items-center justify-center font-bold text-xs shrink-0">
                    {currentUser.fullName ? currentUser.fullName.slice(0, 2).toUpperCase() : "AL"}
                  </div>
                )}
                <div className="flex flex-col min-w-0 text-left">
                  <span className="text-xs font-bold text-white truncate">
                    {currentUser.fullName}
                  </span>
                  <span className="text-[11px] text-slate-300 truncate">
                    {currentUser.email}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleNavClick("profile")}
                  className="py-2 px-3 bg-[#103459] hover:bg-[#164370] text-white text-xs font-semibold rounded-xl text-center transition-colors cursor-pointer"
                >
                  Meu Perfil
                </button>
                <button
                  onClick={() => {
                    if (onLogout) onLogout();
                    setMobileOpen(false);
                  }}
                  className="py-2 px-3 bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  title="Terminar Sessão"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sair</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    if (onLoginClick) onLoginClick();
                    setMobileOpen(false);
                  }}
                  className="w-full py-2.5 px-2 bg-[#103459] hover:bg-slate-700 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer text-center"
                >
                  Entrar
                </button>
                <button
                  onClick={() => {
                    if (onRegisterClick) onRegisterClick();
                    setMobileOpen(false);
                  }}
                  className="w-full py-2.5 px-2 bg-[#0d9488] hover:bg-[#0f766e] text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer text-center"
                >
                  Criar Conta
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0a2540] border-t border-slate-800 px-2 py-1.5 grid grid-cols-5 gap-1"
        id="cursaqi-mobile-bottom-nav"
      >
        <button
          onClick={() => handleNavClick("home")}
          className={`py-2 px-1 rounded-xl flex flex-col items-center gap-1 text-[10px] font-medium transition-colors cursor-pointer ${
            currentView === "home" || currentView === "dashboard"
              ? "bg-[#0d9488] text-white font-semibold"
              : "text-slate-300 hover:text-white"
          }`}
        >
          <Home className="h-4 w-4" />
          <span>Início</span>
        </button>

        <button
          onClick={() => handleNavClick("courses")}
          className={`py-2 px-1 rounded-xl flex flex-col items-center gap-1 text-[10px] font-medium transition-colors cursor-pointer ${
            currentView === "courses"
              ? "bg-[#0d9488] text-white font-semibold"
              : "text-slate-300 hover:text-white"
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>Cursos</span>
        </button>

        <button
          onClick={() => handleNavClick("community")}
          className={`py-2 px-1 rounded-xl flex flex-col items-center gap-1 text-[10px] font-medium transition-colors cursor-pointer ${
            currentView === "community"
              ? "bg-[#0d9488] text-white font-semibold"
              : "text-slate-300 hover:text-white"
          }`}
        >
          <Users className="h-4 w-4" />
          <span>Comunidade</span>
        </button>

        <button
          onClick={() => handleNavClick("certificates")}
          className={`py-2 px-1 rounded-xl flex flex-col items-center gap-1 text-[10px] font-medium transition-colors cursor-pointer ${
            currentView === "certificates"
              ? "bg-[#0d9488] text-white font-semibold"
              : "text-slate-300 hover:text-white"
          }`}
        >
          <Award className="h-4 w-4" />
          <span>Certificados</span>
        </button>

        <button
          onClick={() => handleNavClick("profile")}
          className={`py-2 px-1 rounded-xl flex flex-col items-center gap-1 text-[10px] font-medium transition-colors cursor-pointer ${
            currentView === "profile"
              ? "bg-[#0d9488] text-white font-semibold"
              : "text-slate-300 hover:text-white"
          }`}
        >
          <User className="h-4 w-4" />
          <span>Perfil</span>
        </button>
      </nav>
    </>
  );
}
