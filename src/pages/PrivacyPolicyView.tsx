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
            <h2 className="text-lg font-bold text-[#0a2540]">2. Dados recolhidos</h2>
            <p>Podemos recolher:</p>
            <ul className="ml-5 list-disc space-y-1">
              <li>nome, endereço de e-mail, WhatsApp e morada;</li>
              <li>dados de autenticação, perfil e preferências;</li>
              <li>cursos inscritos, progresso, aulas vistas e respostas a quizzes;</li>
              <li>pagamentos, comprovativos e estado de aprovação;</li>
              <li>mensagens enviadas à comunidade ou suporte;</li>
              <li>dados técnicos, endereço IP, dispositivo e registos de erros;</li>
              <li>token do Firebase Cloud Messaging, quando o utilizador ativa notificações push.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0a2540]">3. Finalidades</h2>
            <p>
              Os dados são utilizados para criar e proteger a conta, disponibilizar cursos,
              guardar progresso, emitir certificados, processar pagamentos, responder a
              pedidos de suporte, melhorar a plataforma e enviar notificações solicitadas.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0a2540]">4. Autenticação Google</h2>
            <p>
              O login com Google é realizado pelo Supabase Auth. A CUrsaQi recebe os dados
              necessários para criar ou identificar o perfil, como nome, e-mail e fotografia,
              conforme as permissões concedidas. A CUrsaQi não usa o Firebase para autenticação.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0a2540]">5. Notificações push</h2>
            <p>
              O Firebase Cloud Messaging é usado exclusivamente para notificações push.
              O token só é criado após autorização do utilizador e pode ser removido quando
              o utilizador desativa as notificações no navegador ou termina a sessão.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0a2540]">6. Serviços terceiros</h2>
            <p>
              Utilizamos Supabase para autenticação, base de dados e armazenamento; Firebase
              Cloud Messaging para notificações; Sentry para registo de erros, quando
              configurado; e fornecedores de alojamento e análise necessários ao serviço.
              Cada fornecedor trata os dados segundo as suas políticas e salvaguardas.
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
            <h2 className="text-lg font-bold text-[#0a2540]">10. Alterações</h2>
            <p>
              Esta política pode ser atualizada. A data de revisão será alterada e,
              quando necessário, será apresentado um aviso adicional.
            </p>
          </section>
        </div>
      </article>
    </main>
  );
}
