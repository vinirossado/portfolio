"use client"

import { LinhaColorida } from "@/components/code-terminal"
import { useLanguage } from "@/components/language-provider"
import { Folha } from "@/components/placa/paineis/base"
import { useDigitacao } from "@/components/placa/usar-digitacao"
import { anosDeExperiencia, EMPRESA_ATUAL } from "@/lib/career"
import { criarSnippets } from "@/lib/terminal-snippets"

/**
 * O terminal em tamanho de leitura: F#, digitando.
 *
 * Este painel ja foi o `CodeTerminal` inteiro com as duas abas, e depois as
 * duas linguagens lado a lado. As duas versoes tinham a mesma falha: davam
 * espaco igual a duas coisas quando so uma delas e o assunto. F# e o que mudou
 * no trabalho atual, e e o que o modulo da placa mostra — o painel e o mesmo
 * codigo com ar para respirar, nao um segundo conteudo.
 *
 * O C# continua existindo no terminal do Hero, em `/`, onde o seletor das duas
 * linguagens e o ponto.
 *
 * Digita porque e o que o modulo faz, e porque codigo parado le como um bloco
 * de texto que por acaso tem indentacao. Clicar revela tudo: quem ja viu nao
 * precisa esperar de novo.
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

  const { linhas, digitando, revelarTudo } = useDigitacao(fsharp.linhas.join("\n"))

  return (
    <Folha resumo={`UART0 · ${fsharp.arquivo} · ${fsharp.linhas.length} LOC`}>
      <section className="overflow-hidden rounded-lg border border-amber-200/15 bg-navy-900 shadow-lg">
        <header className="flex shrink-0 items-center gap-2 border-b border-amber-200/15 px-3 py-2">
          <span className="flex gap-1" aria-hidden="true">
            {["bg-red-400/70", "bg-amber-400/70", "bg-emerald-400/70"].map((cor) => (
              <span key={cor} className={`h-2 w-2 rounded-full ${cor}`} />
            ))}
          </span>
          <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-amber-200/60">{fsharp.arquivo}</h3>
          <span className="ml-auto font-mono text-[11px] text-amber-200/70">F#</span>
        </header>

        {/* `onClick` num `div` com `role`/`tabIndex` e nao um `button`: o alvo e
            a janela inteira, e um botao envolvendo um `pre` quebra a selecao de
            texto do codigo. */}
        <div
          role="button"
          tabIndex={digitando ? 0 : -1}
          aria-label={digitando ? t("placaTerminalPular") : undefined}
          onClick={revelarTudo}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") revelarTudo()
          }}
          className="cursor-default focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-400"
        >
          {/*
            A altura e reservada pelo numero TOTAL de linhas, nao pelo que ja
            foi digitado. Sem isso o painel cresce a cada linha e, centralizado
            na tela, empurra o conteudo para os dois lados enquanto voce le —
            a animacao vira tremor.
          */}
          <pre
            className="overflow-x-auto px-4 py-4 font-mono text-xs leading-[1.65] text-slate-300 sm:text-[13px]"
            style={{ minHeight: `calc(${fsharp.linhas.length} * 1.65em + 2rem)` }}
          >
            {linhas.map((linha, i) => (
              <div key={i}>
                {/* Linha vazia precisa de altura: sem o espaco o `div` colapsa e
                    o respiro do codigo some. */}
                {linha ? <LinhaColorida line={linha} lang="fsharp" /> : " "}
                {digitando && i === linhas.length - 1 ? (
                  <span className="ml-0.5 inline-block h-[0.95em] w-[0.5em] animate-pulse align-[-0.15em] bg-amber-300" />
                ) : null}
              </div>
            ))}
          </pre>
        </div>
      </section>
    </Folha>
  )
}
