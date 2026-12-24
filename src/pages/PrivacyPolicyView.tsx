import { Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export default function PrivacyPolicyView() {
  return (
    <main className="min-h-screen bg-[#f8fafc] px-4 py-10 font-sans">
      <article className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-bold text-[#0d9488] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar à página inicial
        </Link>

        <header className="mt-6 border-b border-slate-200 pb-6">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-[#0d9488]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h1 className="font-display text-3xl font-bold text-[#0a2540]">
            Política de Privacidade
          </h1>
          <p className="mt-2 text-sm text-slate-500">Última atualização: 24 de dezembro de 2026</p>
        </header>

        <div className="mt-8 space-y-7 text-sm leading-7 text-slate-700">
          <section>
            <h2 className="text-lg font-bold text-[#0a2540]">1. Quem trata os dados</h2>
            <p>
              A CUrsaQi trata os dados necessários ao funcionamento da plataforma.
              Para questões de privacidade, contacte{" "}
              <a className="font-semibold text-[#0d9488] hover:underline" href="mailto:infotechvalige@proton.me">
                infotechvalige@proton.me
              </a>.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0a2540]">2. Dados recolhidos pela aplicação</h2>
            <p>
              A CUrsaQi recolhe apenas os dados necessários para prestar os serviços
              solicitados. Dependendo do uso da plataforma, podemos recolher:
            </p>
            <ul className="ml-5 list-disc space-y-1">
              <li>dados de conta: nome completo, e-mail, palavra-passe protegida, WhatsApp e morada;</li>
              <li>dados de perfil: fotografia, preferências, favoritos e tipo de plano;</li>
              <li>dados de aprendizagem: cursos inscritos, progresso, aulas vistas, quizzes, resultados de exames e certificados;</li>
              <li>dados de pagamento: curso adquirido, método escolhido, referência da transação, comprovativo, estado do ticket e notas de revisão;</li>
              <li>dados de comunicação: mensagens enviadas à comunidade ou suporte e nome escolhido para participar;</li>
              <li>dados técnicos: endereço IP, tipo de navegador, dispositivo, páginas acedidas, hora de acesso e registos de erros;</li>
              <li>identificador de notificações push, apenas após o utilizador conceder permissão.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0a2540]">3. Como usamos os dados</h2>
            <p>
              Usamos os dados para criar e autenticar contas, disponibilizar cursos,
              guardar o progresso, emitir certificados, validar pagamentos, responder a
              pedidos de suporte, proteger a plataforma contra fraude e abuso, manter
              preferências, enviar notificações solicitadas e corrigir erros técnicos.
              Não usamos os dados para vender produtos ou serviços de terceiros.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0a2540]">4. Base e consentimento</h2>
            <p>
              O tratamento ocorre para executar os serviços solicitados, cumprir obrigações
              legais, proteger interesses legítimos da CUrsaQi e, quando necessário, com base
              no consentimento do utilizador. A autorização de notificações push pode ser
              retirada nas definições do navegador ou através do controlo disponível na
              plataforma.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0a2540]">5. Notificações push</h2>
            <p>
              O Firebase Cloud Messaging é usado exclusivamente para notificações push.
              O token só é criado após autorização do utilizador e pode ser removido quando
              o utilizador desativa as notificações no navegador. O Firebase não é usado
              para autenticação da conta.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0a2540]">6. Serviços terceiros e partilha</h2>
            <p>
              Utilizamos Supabase para autenticação, base de dados e armazenamento; Firebase
              Cloud Messaging para notificações; Sentry para registo de erros, quando
              configurado; e fornecedores de alojamento e análise necessários ao serviço.
              Estes fornecedores recebem apenas os dados necessários à sua função. Não
              vendemos dados pessoais e não os partilhamos para publicidade independente.
              Podemos divulgar dados quando exigido por lei ou para proteger direitos,
              segurança e prevenção de fraude.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0a2540]">7. Cookies e armazenamento local</h2>
            <p>
              Usamos cookies essenciais e armazenamento local para manter a sessão,
              preferências, progresso e conteúdo em cache. O utilizador pode desativar
              cookies no navegador, mas algumas funcionalidades podem deixar de funcionar.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0a2540]">8. Conservação e segurança</h2>
            <p>
              Conservamos os dados apenas pelo período necessário às finalidades descritas,
              obrigações legais e prevenção de fraude. Aplicamos controlo de acesso,
              autenticação, políticas de segurança e medidas técnicas adequadas, embora
              nenhum sistema seja totalmente livre de risco.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0a2540]">9. Direitos do utilizador</h2>
            <p>
              O utilizador pode solicitar acesso, correção, exclusão ou esclarecimentos sobre
              os seus dados, bem como retirar consentimento para notificações push.
              Pedidos podem ser enviados para{" "}
              <a className="font-semibold text-[#0d9488] hover:underline" href="mailto:infotechvalige@proton.me">
                infotechvalige@proton.me
              </a>.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0a2540]">10. Menores</h2>
            <p>
              A plataforma pode ser utilizada por menores apenas com autorização e
              acompanhamento do responsável legal. Se identificar que recolhemos dados de
              uma criança sem autorização adequada, contacte-nos para solicitar a remoção.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0a2540]">11. Alterações</h2>
            <p>
              Esta política pode ser atualizada. A data de revisão será alterada e,
              quando necessário, será apresentado um aviso adicional.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0a2540]">12. Contacto</h2>
            <p>
              Para exercer direitos de privacidade ou fazer perguntas, contacte{" "}
              <a className="font-semibold text-[#0d9488] hover:underline" href="mailto:infotechvalige@proton.me">
                infotechvalige@proton.me
              </a>.
              Responderemos dentro dos prazos exigidos pela legislação aplicável.
            </p>
          </section>
        </div>
      </article>
    </main>
  );
}
