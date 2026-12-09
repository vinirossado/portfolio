"use client"

import { Mono, Silk, type Corpo } from "@/components/placa/corpos"
import { anosDeExperiencia, EMPRESA_ATUAL } from "@/lib/career"
import { criarSnippets } from "@/lib/terminal-snippets"

/**
 * O modulo de console (UART0): a janelinha de codigo no meio da faixa de baixo.
 *
 * Sozinho num arquivo porque e a unica peca cujo conteudo nao e DADO do
 * portfolio — nao e uma contagem, uma data nem uma lista, e codigo-fonte. E
 * porque `corpos.tsx` passou de 300 linhas quando ela entrou, e esta era a
 * divisao natural (regra 01).
 */
export default function CorpoTerminal({ t }: Corpo) {
  const snippets = criarSnippets({
    nome: "Vinicius Rossado",
    cargo: t("seniorEngineer"),
    empresa: EMPRESA_ATUAL.nome,
    anos: anosDeExperiencia(),
  })
  /*
    O F# e nao o C#: a aba de F# e a que diz o que mudou no trabalho atual, e
    numa janelinha so cabe uma das duas. A outra continua a um
    clique, no painel, com as duas abas e a digitacao.
  */
  const fsharp = snippets.find((snippet) => snippet.id === "fsharp") ?? snippets[0]
  /* Sem as linhas em branco: a janela tem altura para 12 linhas de codigo, e
     gastar tres delas com vao deixaria o modulo pela metade. */
  const linhas = fsharp.linhas.filter((linha) => linha.trim()).slice(0, 12)

  return (
    <div className="flex h-full flex-col">
      {/* Barra da janela: tres bolinhas e o nome do arquivo, que e o que faz
          sete linhas de texto lerem como um terminal e nao como um paragrafo. */}
      <div className="flex shrink-0 items-center gap-[0.35cqw] border-b border-amber-700/20 px-[0.6cqw] py-[0.35cqw] dark:border-amber-200/15">
        <span className="flex gap-[0.2cqw]">
          {["bg-red-400/70", "bg-amber-400/70", "bg-emerald-400/70"].map((cor) => (
            <span key={cor} className={`h-[0.4cqw] w-[0.4cqw] rounded-full ${cor}`} />
          ))}
        </span>
        <Silk>{fsharp.arquivo}</Silk>
        <span className="ml-auto">
          <Mono>F#</Mono>
        </span>
      </div>

      <pre className="min-h-0 flex-1 overflow-hidden px-[0.6cqw] py-[0.35cqw] font-mono text-[0.56cqw] leading-[1.55] text-slate-600 dark:text-slate-300">
        {linhas.map((linha) => (
          <div key={linha} className="truncate">
            {linha}
          </div>
        ))}
      </pre>
    </div>
  )
}
