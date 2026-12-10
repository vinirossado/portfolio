"use client"

import { LinhaColorida } from "@/components/code-terminal"
import { useLanguage } from "@/components/language-provider"
import { Folha } from "@/components/placa/paineis/base"
import { anosDeExperiencia, EMPRESA_ATUAL } from "@/lib/career"
import { criarSnippets, type SnippetTerminal } from "@/lib/terminal-snippets"

/**
 * As duas linguagens LADO A LADO.
 *
 * O painel abria o `CodeTerminal` inteiro: as abas, a digitacao, o botao de
 * pular. So que a digitacao voce acabou de ver no modulo da placa, ao clicar
 * nele — repeti-la aqui e mostrar de novo o que fez voce clicar, e com uma aba
 * escondendo metade do conteudo.
 *
 * O que o painel tem e a tela inteira, e o que o modulo nao consegue mostrar e
 * a COMPARACAO. As duas versoes dizem a mesma coisa de proposito — e esse o
 * ponto do seletor, como `lib/terminal-snippets.ts` explica —, e comparar
 * exige as duas visiveis ao mesmo tempo, nao uma aba de cada vez.
 *
 * Janela escura nos dois temas: `LinhaColorida` pinta com paleta de terminal,
 * escolhida contra fundo escuro.
 */

function Janela({ snippet }: { snippet: SnippetTerminal }) {
  return (
    <section className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-amber-200/15 bg-navy-900 shadow-lg">
      <header className="flex shrink-0 items-center gap-2 border-b border-amber-200/15 px-3 py-2">
        <span className="flex gap-1" aria-hidden="true">
          {["bg-red-400/70", "bg-amber-400/70", "bg-emerald-400/70"].map((cor) => (
            <span key={cor} className={`h-2 w-2 rounded-full ${cor}`} />
          ))}
        </span>
        <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-amber-200/60">{snippet.arquivo}</h3>
      </header>

      <pre className="min-w-0 overflow-x-auto px-3 py-3 font-mono text-[11.5px] leading-[1.6] text-slate-300 sm:text-xs">
        {snippet.linhas.map((linha, i) => (
          <div key={i}>
            {/* Linha vazia precisa de altura: sem o espaco o `div` colapsa e o
                respiro do codigo some. */}
            {linha ? <LinhaColorida line={linha} lang={snippet.id} /> : " "}
          </div>
        ))}
      </pre>
    </section>
  )
}

export default function PainelTerminal() {
  const { t } = useLanguage()

  const snippets = criarSnippets({
    nome: "Vinicius Rossado",
    cargo: t("seniorEngineer"),
    empresa: EMPRESA_ATUAL.nome,
    anos: anosDeExperiencia(),
  })

  return (
    <Folha resumo={t("placaTerminalSub")}>
      <div className="grid gap-4 lg:grid-cols-2">
        {snippets.map((snippet) => (
          <Janela key={snippet.id} snippet={snippet} />
        ))}
      </div>
    </Folha>
  )
}
