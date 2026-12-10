"use client"

import { useEffect, useState } from "react"
import { useReducedMotion } from "framer-motion"

import { LinhaColorida } from "@/components/code-terminal"
import type { Corpo } from "@/components/placa/corpos"
import { anosDeExperiencia, EMPRESA_ATUAL } from "@/lib/career"
import { criarSnippets } from "@/lib/terminal-snippets"

/**
 * O modulo de console (UART0): a janelinha de codigo no meio da faixa de baixo.
 *
 * Digita e colore como o terminal do painel, e nao por simetria: parado e
 * cinza ele lia como um bloco de texto que por acaso tem indentacao. O que faz
 * aquilo ser reconhecido como codigo e a cor do token e o cursor andando.
 *
 * O colorizador e `LinhaColorida`, importado de `code-terminal.tsx` — o mesmo
 * que o painel usa. Duplicar o mapa de tokens aqui criaria duas gramaticas
 * para a mesma linguagem, que divergem na primeira vez que alguem ajustar uma
 * delas.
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

  const texto = linhas.join("\n")
  const reduzido = useReducedMotion()

  /*
    Comeca REVELADO e so entao recolhe para digitar.

    A ordem importa: o site e `output: 'export'`, entao o HTML do build ja
    carrega o codigo inteiro — sem JavaScript, o modulo mostra o codigo em vez
    de uma janela vazia. A primeira renderizacao do cliente bate com a do
    servidor (as duas revelam tudo), e so o efeito, que roda depois da
    hidratacao, recolhe e anima.
  */
  const [revelados, setRevelados] = useState(texto.length)

  useEffect(() => {
    if (reduzido) {
      setRevelados(texto.length)
      return
    }

    let i = 0
    setRevelados(0)
    const id = setInterval(() => {
      i += 2
      setRevelados(i)
      if (i >= texto.length) clearInterval(id)
    }, 28)
    return () => clearInterval(id)
  }, [texto, reduzido])

  const visiveis = texto.slice(0, revelados).split("\n")
  const digitando = revelados < texto.length

  /*
    Janela escura nos DOIS temas, e nao acompanhando o tema do site.

    `LinhaColorida` pinta token com a paleta de terminal — azul, teal, roxo
    claros — que foi escolhida contra fundo escuro. Sobre o creme do tema claro
    ela fica ilegivel. E terminal e escuro: acompanhar o tema aqui seria
    coerencia com o site custando a identidade da coisa que esta sendo
    mostrada.
  */
  return (
    <div className="flex h-full flex-col bg-navy-900">
      {/* Barra da janela: tres bolinhas e o nome do arquivo, que e o que faz
          doze linhas de texto lerem como um terminal e nao como um paragrafo. */}
      <div className="flex shrink-0 items-center gap-[0.35cqw] border-b border-amber-200/15 px-[0.6cqw] py-[0.35cqw]">
        <span className="flex gap-[0.2cqw]">
          {["bg-red-400/70", "bg-amber-400/70", "bg-emerald-400/70"].map((cor) => (
            <span key={cor} className={`h-[0.4cqw] w-[0.4cqw] rounded-full ${cor}`} />
          ))}
        </span>
        <span className="font-mono text-[0.66cqw] uppercase tracking-[0.14em] text-amber-200/55">
          {fsharp.arquivo}
        </span>
        <span className="ml-auto font-mono text-[0.78cqw] text-amber-200/70">F#</span>
      </div>

      <pre className="min-h-0 flex-1 overflow-hidden px-[0.6cqw] py-[0.35cqw] font-mono text-[0.58cqw] leading-[1.5] text-slate-300">
        {visiveis.map((linha, i) => (
          <div key={i} className="truncate">
            <LinhaColorida line={linha} lang="fsharp" />
            {digitando && i === visiveis.length - 1 ? (
              <span className="ml-[0.05cqw] inline-block h-[0.7cqw] w-[0.16cqw] align-[-0.08cqw] bg-amber-300" />
            ) : null}
          </div>
        ))}
      </pre>
    </div>
  )
}
