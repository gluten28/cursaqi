import {
  CheckCircle2,
  Cookie,
  Database,
  Lock,
  Mail,
  MessageCircle,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';
import { useApp } from '../context/AppContext';
import { Link } from '../lib/router';
import { SITE_CONFIG } from '../lib/supabase';

const dataUsageRows = [
  {
    category: 'Identificação e Conta',
    examples: 'Nome completo, endereço de email, fotografia de perfil, localização.',
    purpose: 'Criar e autenticar a conta, personalizar a Área do Aluno e emitir certificados com o nome correto.',
  },
  {
    category: 'Aprendizagem e Progresso',
    examples: 'Aulas concluídas, cursos favoritos, anotações pessoais e dúvidas publicadas.',
    purpose: 'Guardar o ponto de estudo, libertar certificados ao concluir 100% do curso e responder às suas questões.',
  },
  {
    category: 'Pagamentos e Faturação',
    examples: 'Método escolhido (M-Pesa, e-Mola, cartão ou NIB), código do pedido, cupom aplicado.',
    purpose: 'Processar matrículas, confirmar pagamentos, emitir recibos e prevenir fraudes. Não armazenamos números completos de cartão ou PIN M-Pesa/e-Mola.',
  },
  {
    category: 'Dados Técnicos e Segurança',
    examples: 'Tipo de navegador, dispositivo, registos de sessão e preferências de cookies.',
    purpose: 'Garantir o funcionamento responsivo em celular, tablet e desktop, proteger contas e melhorar a velocidade da plataforma.',
  },
];

const cookieRows = [
  {
    name: 'cursaqi_state_v1',
    type: 'Essencial',
    duration: 'Persistente local',
    purpose: 'Mantém a sessão local, progresso das aulas, favoritos e preferências da área de estudo.',
  },
  {
    name: 'cursaqi_cookie_consent',
    type: 'Essencial',
    duration: '12 meses',
    purpose: 'Guarda a sua decisão no banner de cookies (essenciais, preferências e análise).',
  },
  {
    name: 'sb-* (Supabase Auth)',
    type: 'Essencial',
    duration: 'Sessão / Renovável',
    purpose: 'Autentica o utilizador de forma segura e verifica permissões de acesso (incluindo verificação de administrador).',
  },
  {
    name: 'Preferências de UI',
    type: 'Preferências (Opcional)',
    duration: '6 meses',
    purpose: 'Memoriza filtros de categorias, ordenação no catálogo e escolhas de visualização.',
  },
  {
    name: 'Métricas de Uso',
    type: 'Análise (Opcional)',
    duration: '12 meses',
    purpose: 'Permite entender que cursos são mais procurados e identificar erros de navegação, sem venda de dados.',
  },
];

export function PrivacyPage() {
  const { cookiePrefs, setCookieModalOpen } = useApp();

  return (
    <PublicLayout fullFooter>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
        {/* Header */}
        <section className="bg-surface border border-border-default rounded-2xl p-6 sm:p-8 lg:p-10 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" />
                <span>Proteção de Dados e Cookies</span>
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-ink">
                Política de Privacidade
              </h1>
              <p className="text-sm text-ink-secondary max-w-2xl leading-relaxed">
                Transparência total sobre os dados recolhidos pela {SITE_CONFIG.name}, para que finalidade são utilizados, como são protegidos e como pode gerir os seus cookies.
              </p>
            </div>
            <div className="shrink-0 bg-surface-muted border border-border-subtle rounded-xl px-4 py-3 text-xs text-ink-secondary">
              <p className="font-semibold text-ink">Atualização</p>
              <p className="mt-0.5 font-mono">Maio de 2026</p>
              <p className="mt-1">{SITE_CONFIG.location}</p>
            </div>
          </div>
        </section>

        {/* Data usage overview cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-surface border border-border-default rounded-2xl p-5">
            <Database className="w-5 h-5 text-primary mb-2.5" />
            <h2 className="font-display text-sm font-bold text-ink">Recolha Mínima</h2>
            <p className="text-xs text-ink-secondary mt-1.5 leading-relaxed">
              Apenas recolhemos os dados estritamente necessários para a sua matrícula, estudo, suporte e certificação.
            </p>
          </div>
          <div className="bg-surface border border-border-default rounded-2xl p-5">
            <Lock className="w-5 h-5 text-primary mb-2.5" />
            <h2 className="font-display text-sm font-bold text-ink">Sem Venda de Dados</h2>
            <p className="text-xs text-ink-secondary mt-1.5 leading-relaxed">
              A {SITE_CONFIG.name} nunca vende, aluga ou comercializa dados pessoais de alunos a terceiros.
            </p>
          </div>
          <div className="bg-surface border border-border-default rounded-2xl p-5">
            <UserCheck className="w-5 h-5 text-primary mb-2.5" />
            <h2 className="font-display text-sm font-bold text-ink">Controlo do Aluno</h2>
            <p className="text-xs text-ink-secondary mt-1.5 leading-relaxed">
              Pode consultar, retificar ou solicitar a eliminação dos seus dados e ajustar cookies a qualquer momento.
            </p>
          </div>
        </section>

        {/* Detailed data table */}
        <section className="bg-surface border border-border-default rounded-2xl p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-ink mb-2">
            1. Que dados recolhemos e para que servem
          </h2>
          <p className="text-sm text-ink-secondary mb-5 leading-relaxed">
            Os dados dos utilizadores são tratados exclusivamente para operar a plataforma educacional {SITE_CONFIG.name} e cumprir obrigações legais e contratuais.
          </p>
          <div className="overflow-x-auto border border-border-default rounded-xl">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-surface-muted border-b border-border-default text-xs font-bold uppercase tracking-wider text-ink-secondary">
                  <th className="py-3 px-4">Categoria</th>
                  <th className="py-3 px-4">Dados Tratados</th>
                  <th className="py-3 px-4">Finalidade de Uso</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle text-sm">
                {dataUsageRows.map((row) => (
                  <tr key={row.category} className="hover:bg-surface-muted/50">
                    <td className="py-3.5 px-4 font-semibold text-ink align-top whitespace-nowrap">
                      {row.category}
                    </td>
                    <td className="py-3.5 px-4 text-ink-secondary align-top">
                      {row.examples}
                    </td>
                    <td className="py-3.5 px-4 text-ink-secondary align-top">
                      {row.purpose}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Sharing & Retention */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <article className="bg-surface border border-border-default rounded-2xl p-6">
            <h2 className="font-display text-lg font-bold text-ink mb-3">
              2. Partilha com Serviços Essenciais
            </h2>
            <p className="text-sm text-ink-secondary leading-relaxed mb-3">
              Para entregar os cursos com qualidade, recorremos a fornecedores técnicos confiáveis que processam apenas o mínimo indispensável:
            </p>
            <ul className="space-y-2 text-sm text-ink-secondary">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                <span><strong className="text-ink">Supabase:</strong> autenticação, perfis e controlo seguro de permissões.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                <span><strong className="text-ink">Wistia e ImageKit:</strong> alojamento e reprodução rápida de videoaulas, capas e logótipo.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                <span><strong className="text-ink">Parceiros de pagamento:</strong> confirmação de transações via M-Pesa, e-Mola ou bancos locais.</span>
              </li>
            </ul>
          </article>

          <article className="bg-surface border border-border-default rounded-2xl p-6">
            <h2 className="font-display text-lg font-bold text-ink mb-3">
              3. Retenção e Direitos do Utilizador
            </h2>
            <p className="text-sm text-ink-secondary leading-relaxed mb-3">
              Mantemos os seus dados enquanto a sua conta estiver ativa e durante o período exigido por lei para registos fiscais e validação de certificados emitidos.
            </p>
            <ul className="space-y-2 text-sm text-ink-secondary">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <span>Aceder e exportar os dados associados à sua conta.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <span>Atualizar nome, email e preferências na página <Link to="/configuracoes" className="text-primary font-semibold hover:underline">Conta</Link>.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <span>Solicitar retificação ou eliminação através do nosso suporte oficial.</span>
              </li>
            </ul>
          </article>
        </section>

        {/* Cookies Policy */}
        <section id="cookies" className="scroll-mt-24 bg-surface border border-border-default rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
            <div>
              <div className="inline-flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-wider mb-1">
                <Cookie className="w-4 h-4" />
                <span>Política de Cookies</span>
              </div>
              <h2 className="font-display text-xl font-bold text-ink">
                4. Cookies e Armazenamento Local
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setCookieModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Cookie className="w-4 h-4" />
              <span>Gerir Cookies</span>
            </button>
          </div>

          <p className="text-sm text-ink-secondary mb-4 leading-relaxed">
            Cookies são pequenos ficheiros guardados no seu navegador para manter a sessão ativa, recordar o seu progresso e melhorar a experiência. Pode alterar a sua escolha a qualquer momento.
          </p>

          {cookiePrefs && (
            <div className="mb-5 p-3.5 rounded-xl bg-surface-muted border border-border-subtle flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-secondary">
              <span className="font-semibold text-ink">Estado atual:</span>
              <span>Essenciais: <strong className="text-success">Ativos</strong></span>
              <span>Preferências: <strong className="text-ink">{cookiePrefs.preferences ? 'Ativos' : 'Desativados'}</strong></span>
              <span>Análise: <strong className="text-ink">{cookiePrefs.analytics ? 'Ativos' : 'Desativados'}</strong></span>
            </div>
          )}

          <div className="overflow-x-auto border border-border-default rounded-xl">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-surface-muted border-b border-border-default text-xs font-bold uppercase tracking-wider text-ink-secondary">
                  <th className="py-3 px-4">Identificador</th>
                  <th className="py-3 px-4">Tipo</th>
                  <th className="py-3 px-4">Duração</th>
                  <th className="py-3 px-4">Função</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle text-sm">
                {cookieRows.map((cookie) => (
                  <tr key={cookie.name} className="hover:bg-surface-muted/50">
                    <td className="py-3.5 px-4 font-mono text-xs font-semibold text-ink align-top whitespace-nowrap">
                      {cookie.name}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold text-primary align-top whitespace-nowrap">
                      {cookie.type}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-ink-secondary align-top whitespace-nowrap">
                      {cookie.duration}
                    </td>
                    <td className="py-3.5 px-4 text-ink-secondary align-top">
                      {cookie.purpose}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Contact block */}
        <section className="bg-primary/5 border border-primary/20 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-base font-bold text-ink">
              Contacto do Encarregado de Privacidade
            </h3>
            <p className="text-sm text-ink-secondary mt-1">
              {SITE_CONFIG.name} • {SITE_CONFIG.location} • {SITE_CONFIG.email}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <a
              href={SITE_CONFIG.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp</span>
            </a>
            <a
              href={`mailto:${SITE_CONFIG.email}`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border-default bg-surface hover:bg-surface-muted text-ink text-xs font-semibold transition-colors"
            >
              <Mail className="w-4 h-4" />
              <span>Enviar Email</span>
            </a>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
