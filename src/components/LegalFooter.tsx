import { Link } from "react-router-dom";

interface LegalFooterProps {
  hasSidebar?: boolean;
  hasMobileNavigation?: boolean;
}

export default function LegalFooter({
  hasSidebar = false,
  hasMobileNavigation = false,
}: LegalFooterProps) {
  return (
    <footer
      className={`fixed inset-x-0 z-30 border-t border-slate-200 bg-white px-4 py-4 text-xs text-slate-600 shadow-[0_-4px_18px_rgba(15,23,42,0.08)] ${
        hasMobileNavigation ? "bottom-16" : "bottom-0"
      } ${hasSidebar ? "lg:left-72" : ""}`}
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} CUrsaQi. Todos os direitos reservados.</p>
        <nav aria-label="Informações legais" className="flex gap-5">
          <Link
            to="/termos-de-uso"
            className="font-semibold hover:text-[#0d9488] hover:underline"
          >
            Termos de Uso
          </Link>
          <Link
            to="/politica-de-privacidade"
            className="font-semibold hover:text-[#0d9488] hover:underline"
          >
            Política de Privacidade
          </Link>
        </nav>
      </div>
    </footer>
  );
}
