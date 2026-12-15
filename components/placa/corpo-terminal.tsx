"use client"

import { useState } from "react"

import { LinhaColorida } from "@/components/code-terminal"
import type { Corpo } from "@/components/placa/corpos"
import { useDigitacao } from "@/components/placa/usar-digitacao"
import { anosDeExperiencia, EMPRESA_ATUAL } from "@/lib/career"
import { criarSnippets, type LinguagemTerminal } from "@/lib/terminal-snippets"

/**
 * O modulo de console (UART0), com seletor de linguagem.
 *
 * Esta peca NAO abre painel, e e a unica de conteudo que nao abre — ela age no
 * lugar, como o DIP de idioma e o LED de tema. O painel que ela tinha era um
 * arquivo de 38 linhas num modal: com scroll, e sem dizer nada que o modulo ja
 * nao dissesse.
 *
 * O que ele nunca entregou foi o unico motivo de existirem DUAS versoes do
 * codigo. `lib/terminal-snippets.ts` e explicito: "nao sao dois conteudos
 * diferentes, e o mesmo perfil escrito em duas linguagens — por isso vale
 * comparar". Comparar exige trocar, e trocar e uma acao; entao a acao mora
 * aqui, no cabecalho da janela, onde um terminal de verdade poria as abas.
 *
 * Trocar re-dispara a digitacao sozinho: `useDigitacao` depende do texto, e o
 * texto muda com a linguagem.
 *
 * Sozinho num arquivo porque e a unica peca cujo conteudo nao e DADO do
 * portfolio — nao e contagem, data nem lista, e codigo-fonte — e porque
 * `corpos.tsx` passou de 300 linhas quando ela entrou (regra 01).
 */

const ABAS: Array<{ id: LinguagemTerminal; rotulo: string }> = [
  { id: "csharp", rotulo: "C#" },
  { id: "fsharp", rotulo: "F#" },
]

/** Quantas linhas cabem na janela do modulo sem cortar nem rolar. */
const LINHAS_VISIVEIS = 12

export default function CorpoTerminal({ t }: Corpo) {
  const [linguagem, setLinguagem] = useState<LinguagemTerminal>("fsharp")

  const snippets = criarSnippets({
    nome: "Vinicius Rossado",
    cargo: t("seniorEngineer"),
    empresa: EMPRESA_ATUAL.nome,
    anos: anosDeExperiencia(),
  })
  const snippet = snippets.find((s) => s.id === linguagem) ?? snippets[0]

  /* Sem as linhas em branco: a janela tem altura para doze linhas de codigo, e
     gastar tres delas com vao deixaria o modulo pela metade. */
  const linhas = snippet.linhas.filter((linha) => linha.trim()).slice(0, LINHAS_VISIVEIS)
  const { linhas: visiveis, digitando } = useDigitacao(linhas.join("\n"))

  /*
    Janela escura nos DOIS temas, e nao acompanhando o tema do site.

    `LinhaColorida` pinta token com a paleta de terminal — azul, teal, roxo
    claros — que foi escolhida contra fundo escuro. Sobre o creme do tema claro
    ela fica ilegivel. E terminal e escuro: acompanhar o tema aqui seria
    coerencia com o site custando a identidade da coisa mostrada.
  */
  return (
    <div className="flex h-full flex-col bg-navy-900">
      <div className="flex shrink-0 items-center gap-[0.35cqw] border-b border-amber-200/15 px-[0.6cqw] py-[0.3cqw]">
        <span className="flex gap-[0.2cqw]" aria-hidden="true">
          {["bg-red-400/70", "bg-amber-400/70", "bg-emerald-400/70"].map((cor) => (
            <span key={cor} className={`h-[0.4cqw] w-[0.4cqw] rounded-full ${cor}`} />
          ))}
        </span>
        <span className="truncate font-mono text-[0.66cqw] uppercase tracking-[0.14em] text-amber-200/55">
          {snippet.arquivo}
        </span>

        {/* As abas, onde um terminal de verdade as poria. */}
        <span className="ml-auto flex shrink-0 gap-[0.2cqw]">
          {ABAS.map((aba) => (
            <button
              key={aba.id}
              type="button"
              onClick={() => setLinguagem(aba.id)}
              aria-pressed={linguagem === aba.id}
              className={`rounded-[0.1cqw] px-[0.4cqw] py-[0.1cqw] font-mono text-[0.72cqw] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-400 ${
                linguagem === aba.id
                  ? "bg-amber-300/20 text-amber-200"
                  : "text-slate-400 hover:bg-amber-300/10 hover:text-amber-200/80"
              }`}
            >
              {aba.rotulo}
            </button>
          ))}
        </span>
      </div>

      <pre className="min-h-0 flex-1 overflow-hidden px-[0.6cqw] py-[0.35cqw] font-mono text-[0.58cqw] leading-[1.5] text-slate-300">
        {visiveis.map((linha, i) => (
          /* `whitespace-pre` e nao `truncate`: aquele traz `white-space: nowrap`,
             que COLAPSA sequencias de espaco — a indentacao do codigo vinha
             sendo comida desde a primeira versao do modulo, e em C#, que e mais
             aninhado, o resultado era um bloco de linhas todas rentes a
             esquerda. Corta o excesso sem reticencias, que num terminal e o
             comportamento certo. */
          <div key={i} className="overflow-hidden whitespace-pre">
            <LinhaColorida line={linha} lang={linguagem} />
            {digitando && i === visiveis.length - 1 ? (
              <span className="ml-[0.05cqw] inline-block h-[0.7cqw] w-[0.16cqw] animate-pulse align-[-0.08cqw] bg-amber-300" />
            ) : null}
          </div>
        ))}
      </pre>
    </div>
  )
}
