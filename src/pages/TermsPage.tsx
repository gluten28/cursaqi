import { FileText, Mail, MapPin, MessageCircle, Scale, ShieldAlert } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';
import { Link } from '../lib/router';
import { SITE_CONFIG } from '../lib/supabase';

const sections = [
  {
    id: 'aceitacao',
    title: '1. Aceitação dos Termos',
    body: [
      'Ao aceder, registar-se ou adquirir qualquer curso na plataforma CursaQI, com sede operacional em Matola-Moçambique, o utilizador declara ter lido, compreendido e aceite integralmente os presentes Termos de Uso e a nossa Política de Privacidade.',
      'Caso não concorde com alguma das condições descritas neste documento, deverá interromper a utilização da plataforma.',
    ],
  },
  {
    id: 'conta',
    title: '2. Conta de Utilizador e Segurança',
    body: [
      'Para aceder às aulas, progresso, certificados e histórico de pagamentos, o utilizador deve criar uma conta com dados verdadeiros, completos e atualizados.',
      'A conta é pessoal e intransmissível. É expressamente proibida a partilha de credenciais de acesso com terceiros ou a revenda de acessos aos cursos.',
      'As permissões administrativas são controladas exclusivamente no servidor (Supabase) e atribuídas apenas a contas autorizadas pela gestão da CursaQI.',
    ],
  },
  {
    id: 'pagamentos',
    title: '3. Matrículas, Pagamentos e Cupons',
    body: [
      'Os valores dos cursos são apresentados em Meticais (MT) e incluem acesso vitalício ao conteúdo contratado, salvo indicação expressa em contrário.',
      'Os pagamentos podem ser efetuados via M-Pesa, e-Mola, cartão bancário ou transferência bancária (NIB). Em pagamentos por transferência bancária, a ativação da matrícula ocorre após validação do comprovativo pela equipa financeira.',
      'Cupons promocionais estão sujeitos a validade, limite de utilização e não são cumuláveis com outras campanhas, salvo indicação específica.',
    ],
  },
  {
    id: 'reembolso',
    title: '4. Cancelamento e Reembolso',
    body: [
      'O aluno pode solicitar apoio ou revisão de pagamento através do WhatsApp oficial ou email de contacto no prazo máximo de 7 dias após a confirmação da compra, desde que não tenha concluído mais de 20% das aulas nem emitido certificado.',
      'Pedidos de reembolso aprovados são processados pelo mesmo método de pagamento utilizado na matrícula, dentro de prazos bancários ou de operadora móvel.',
    ],
  },
  {
    id: 'propriedade',
    title: '5. Propriedade Intelectual',
    body: [
      'Todos os vídeos, PDFs, apostilas, logótipos, identidades visuais, código-fonte, marcas e materiais complementares disponibilizados na CursaQI pertencem à CursaQI ou aos respetivos formadores licenciados.',
      'O utilizador recebe uma licença limitada, pessoal e não exclusiva para assistir e estudar os conteúdos. É proibido descarregar para redistribuição, copiar, gravar o ecrã, publicar ou comercializar qualquer material sem autorização escrita.',
    ],
  },
  {
    id: 'certificados',
    title: '6. Emissão e Validação de Certificados',
    body: [
      'Os certificados digitais são emitidos automaticamente quando o aluno conclui 100% das aulas obrigatórias do curso.',
      'Cada certificado inclui um código único de validação no formato CQ-XXXX-XXX. O nome exibido no documento corresponde ao nome registado no perfil da conta.',
    ],
  },
  {
    id: 'conduta',
    title: '7. Conduta na Comunidade',
    body: [
      'Nos espaços de dúvidas e comentários das aulas, exige-se respeito mútuo. Não são permitidos conteúdos ofensivos, spam, publicidade não autorizada, links maliciosos ou desrespeito aos formadores e colegas.',
      'A CursaQI reserva-se o direito de moderar comentários e suspender contas que violem estas regras.',
    ],
  },
  {
    id: 'limitacao',
    title: '8. Disponibilidade e Lei Aplicável',
    body: [
      'A CursaQI envida todos os esforços para manter a plataforma disponível 24/7, podendo realizar manutenções programadas ou atualizações técnicas para melhoria de segurança e desempenho.',
      'Estes Termos regem-se pela legislação vigente na República de Moçambique. Qualquer litígio será resolvido preferencialmente por via amigável e, em última instância, no foro competente da Província de Maputo / Matola.',
    ],
  },
];

export function TermsPage() {
  return (
    <PublicLayout fullFooter>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="bg-surface border border-border-default rounded-2xl p-6 sm:p-8 lg:p-10 mb-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-wider">
                <Scale className="w-4 h-4" />
                <span>Documento Legal</span>
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-ink">
                Termos de Uso
              </h1>
              <p className="text-sm text-ink-secondary max-w-2xl">
                Regras e condições gerais que regulam o acesso aos cursos, pagamentos, certificados e convivência na plataforma {SITE_CONFIG.name}.
              </p>
            </div>
            <div className="shrink-0 bg-surface-muted border border-border-subtle rounded-xl px-4 py-3 text-xs text-ink-secondary">
              <p className="font-semibold text-ink">Última atualização</p>
              <p className="mt-0.5 font-mono">Maio de 2026</p>
              <p className="mt-1">{SITE_CONFIG.location}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Index */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-surface border border-border-default rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3 text-sm font-bold text-ink">
              <FileText className="w-4 h-4 text-primary" />
              <span>Índice</span>
            </div>
            <nav className="space-y-1">
              {sections.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => {
                    document
                      .getElementById(section.id)
                      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className="block w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-ink-secondary hover:bg-surface-muted hover:text-primary transition-colors"
                >
                  {section.title}
                </button>
              ))}
            </nav>
            <div className="mt-5 pt-4 border-t border-border-default">
              <Link
                to="/privacidade"
                className="inline-flex items-center gap-2 text-xs font-semibold text-primary hover:underline"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>Ver Política de Privacidade</span>
              </Link>
            </div>
          </aside>

          {/* Content */}
          <div className="lg:col-span-8 space-y-5">
            {sections.map((section) => (
              <article
                key={section.id}
                id={section.id}
                className="scroll-mt-24 bg-surface border border-border-default rounded-2xl p-6 sm:p-7"
              >
                <h2 className="font-display text-lg font-bold text-ink mb-3">
                  {section.title}
                </h2>
                <div className="space-y-3 text-sm text-ink-secondary leading-relaxed">
                  {section.body.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
              </article>
            ))}

            <div className="bg-primary/5 border border-primary/20 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-base font-bold text-ink">
                  Dúvidas sobre estes Termos?
                </h3>
                <p className="text-sm text-ink-secondary mt-1">
                  Fale com a equipa {SITE_CONFIG.name} através dos nossos canais oficiais.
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
                  <span>Email</span>
                </a>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-ink-tertiary px-1">
              <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
              <span>{SITE_CONFIG.name} • {SITE_CONFIG.location}</span>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
