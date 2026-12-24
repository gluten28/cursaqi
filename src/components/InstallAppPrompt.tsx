import { useEffect, useRef, useState } from "react";
import { Download, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISSED_KEY = "cursaqi_install_prompt_dismissed";

function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in window.navigator &&
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone))
  );
}

function isIOS() {
  return /iPad|iPhone|iPod/.test(window.navigator.userAgent);
}

export default function InstallAppPrompt() {
  const installEventRef = useRef<BeforeInstallPromptEvent | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isIOSDevice, setIsIOSDevice] = useState(false);

  useEffect(() => {
    if (isStandalone() || localStorage.getItem(DISMISSED_KEY)) return;

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      installEventRef.current = event as BeforeInstallPromptEvent;
      setIsVisible(true);
    };

    const handleAppInstalled = () => {
      installEventRef.current = null;
      setIsVisible(false);
      localStorage.setItem(DISMISSED_KEY, "installed");
    };

    window.addEventListener(
      "beforeinstallprompt",
      handleBeforeInstallPrompt as EventListener
    );
    window.addEventListener("appinstalled", handleAppInstalled);

    if (isIOS()) {
      setIsIOSDevice(true);
      setIsVisible(true);
    }

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt as EventListener
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const dismissPrompt = () => {
    setIsVisible(false);
    localStorage.setItem(DISMISSED_KEY, "dismissed");
  };

  const installApp = async () => {
    const installEvent = installEventRef.current;
    if (!installEvent) {
      dismissPrompt();
      return;
    }

    await installEvent.prompt();
    const choice = await installEvent.userChoice;
    installEventRef.current = null;

    if (choice.outcome === "accepted") {
      setIsVisible(false);
      localStorage.setItem(DISMISSED_KEY, "accepted");
    } else {
      dismissPrompt();
    }
  };

  if (!isVisible) return null;

  return (
    <aside
      role="dialog"
      aria-label="Instalar aplicação CUrsaQi"
      className="fixed bottom-28 left-4 right-4 z-40 mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl sm:left-auto sm:right-6 sm:mx-0 lg:bottom-28"
    >
      <button
        type="button"
        onClick={dismissPrompt}
        aria-label="Fechar convite para instalar"
        className="absolute right-3 top-3 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
      >
        <X className="h-4 w-4" />
      </button>

      <div className="flex items-start gap-3 pr-7">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0d9488] text-white">
          <Download className="h-5 w-5" />
        </div>
        <div>
          <h2 className="font-display text-sm font-bold text-[#0a2540]">
            Instale o CUrsaQi no seu dispositivo
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            {isIOSDevice
              ? "Toque no botão Partilhar e escolha “Adicionar à Tela Inicial”."
              : "Abra os cursos mais rápido, use a aplicação em tela cheia e tenha uma experiência mais prática."}
          </p>
          <button
            type="button"
            onClick={isIOSDevice ? dismissPrompt : installApp}
            className="mt-3 rounded-xl bg-[#0d9488] px-4 py-2 text-xs font-bold text-white hover:bg-[#0f766e]"
          >
            {isIOSDevice ? "Entendi" : "Instalar aplicação"}
          </button>
        </div>
      </div>
    </aside>
  );
}
