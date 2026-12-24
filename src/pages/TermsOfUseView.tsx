import { Link } from "react-router-dom";
import { ArrowLeft, Scale } from "lucide-react";

export default function TermsOfUseView() {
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
            <Scale className="h-5 w-5" />
          </div>
          <h1 className="font-display text-3xl font-bold text-[#0a2540]">Termos de Uso</h1>
          <p className="mt-2 text-sm text-slate-500">Última atualização: 24 de dezembro de 2026</p>
        </header>

        <div className="mt-8 space-y-7 text-sm leading-7 text-slate-700">
          <section>
            <h2 className="text-lg font-bold text-[#0a2540]">1. Aceitação dos termos</h2>
            <p>
              Ao aceder ou utilizar a CUrsaQi, o utilizador aceita estes Termos de Uso.
              Se não concordar, deve interromper o uso da plataforma.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0a2540]">2. Conta e segurança</h2>
            <p>
              O utilizador deve fornecer informações corretas, proteger a sua palavra-passe
              e informar-nos sobre uso não autorizado. A conta é pessoal e não deve ser
              partilhada.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0a2540]">3. Conteúdos e cursos</h2>
            <p>
              Os cursos, vídeos, materiais, textos e certificados são disponibilizados para
              aprendizagem pessoal. Não é permitido copiar, revender, publicar, distribuir
              ou usar comercialmente os conteúdos sem autorização escrita.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0a2540]">4. Pagamentos e acesso</h2>
            <p>
              Cursos pagos podem exigir comprovativo e validação administrativa. O acesso
              será ativado apenas após aprovação. A CUrsaQi pode solicitar informações
              adicionais para verificar uma transação.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0a2540]">5. Certificados</h2>
            <p>
              Certificados são emitidos conforme os requisitos definidos para cada curso,
              incluindo os resultados mínimos exigidos. A CUrsaQi pode invalidar um
              certificado quando houver fraude, uso indevido ou informação incorreta.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0a2540]">6. Utilização proibida</h2>
            <p>
              É proibido tentar aceder a áreas restritas, interferir com a plataforma,
              introduzir malware, automatizar ações abusivas, publicar conteúdos ilegais,
              assediar outros utilizadores ou violar direitos de propriedade intelectual.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0a2540]">7. Disponibilidade e alterações</h2>
            <p>
              Podemos atualizar conteúdos, funcionalidades e estes termos. A plataforma
              pode ficar temporariamente indisponível por manutenção, falhas técnicas ou
              circunstâncias fora do nosso controlo.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0a2540]">8. Responsabilidade</h2>
            <p>
              Os conteúdos têm finalidade educativa. A CUrsaQi não garante resultados
              profissionais específicos nem responsabilidade por decisões tomadas apenas
              com base nos conteúdos. A responsabilidade será limitada na medida permitida
              pela legislação aplicável.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0a2540]">9. Suspensão e encerramento</h2>
            <p>
              Podemos suspender ou encerrar contas que violem estes termos, coloquem
              outros utilizadores em risco ou afetem a segurança da plataforma.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0a2540]">10. Contacto</h2>
            <p>
              Para questões sobre estes termos, contacte{" "}
              <a className="font-semibold text-[#0d9488] hover:underline" href="mailto:infotechvalige@proton.me">
                infotechvalige@proton.me
              </a>.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0a2540]">11. Privacidade</h2>
            <p>
              O tratamento dos dados pessoais é explicado na{" "}
              <Link
                to="/politica-de-privacidade"
                className="font-semibold text-[#0d9488] hover:underline"
              >
                Política de Privacidade da CUrsaQi
              </Link>.
            </p>
          </section>
        </div>
      </article>
    </main>
  );
}
