"use client"

import { LinhaColorida } from "@/components/code-terminal"
import { useLanguage } from "@/components/language-provider"
import { Folha } from "@/components/placa/paineis/base"
import { anosDeExperiencia, EMPRESA_ATUAL } from "@/lib/career"
import { criarSnippets } from "@/lib/terminal-snippets"

/**
 * O codigo em tamanho de leitura: F#, inteiro, parado.
 *
 * NAO digita, de proposito, e e a quarta versao deste painel — as tres
 * anteriores erraram de jeitos diferentes:
 *
 * 1. `CodeTerminal` com as duas abas: metade do conteudo escondido atras de
 *    uma aba.
 * 2. As duas linguagens lado a lado: espaco igual para duas coisas quando so
 *    uma e o assunto.
 * 3. F# digitando: a digitacao voce acabou de ver no modulo, foi o que te fez
 *    clicar. E para o painel nao tremer enquanto cresce, a altura das 38
 *    linhas era reservada de saida — entao ele abria com um retangulo quase
 *    vazio e duas linhas no topo.
 *
 * A animacao mora no MODULO, que e onde ela chama a atencao; o painel e onde o
 * codigo se le. Sao papeis diferentes, nao a mesma coisa em dois tamanhos.
 *
 * `max-w-2xl` porque a linha mais longa tem ~50 caracteres: numa janela de
 * 1024px o codigo ocupava um terco e o resto era fundo escuro.
 *
 * Janela escura nos dois temas: `LinhaColorida` pinta com paleta de terminal,
 * escolhida contra fundo escuro.
 */
export default function PainelTerminal() {
  const { t } = useLanguage()

  const snippets = criarSnippets({
    nome: "Vinicius Rossado",
    cargo: t("seniorEngineer"),
    empresa: EMPRESA_ATUAL.nome,
    anos: anosDeExperiencia(),
  })
  const fsharp = snippets.find((s) => s.id === "fsharp") ?? snippets[0]

  return (
    <Folha resumo={`UART0 · ${fsharp.arquivo} · ${fsharp.linhas.length} LOC`}>
      <section className="mx-auto max-w-2xl overflow-hidden rounded-lg border border-amber-200/15 bg-navy-900 shadow-lg">
        <header className="flex items-center gap-2 border-b border-amber-200/15 px-3 py-2">
          <span className="flex gap-1" aria-hidden="true">
            {["bg-red-400/70", "bg-amber-400/70", "bg-emerald-400/70"].map((cor) => (
              <span key={cor} className={`h-2 w-2 rounded-full ${cor}`} />
            ))}
          </span>
          <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-amber-200/60">{fsharp.arquivo}</h3>
          <span className="ml-auto font-mono text-[11px] text-amber-200/70">F#</span>
        </header>

        <pre className="overflow-x-auto px-4 py-4 font-mono text-[13px] leading-[1.7] text-slate-300">
          {fsharp.linhas.map((linha, i) => (
            <div key={i}>
              {/* Linha vazia precisa de altura: sem o espaco o `div` colapsa e
                  o respiro do codigo some. */}
              {linha ? <LinhaColorida line={linha} lang="fsharp" /> : " "}
            </div>
          ))}
        </pre>
      </section>
    </Folha>
  )
}
