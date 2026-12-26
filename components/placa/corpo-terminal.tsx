"use client"

import { useEffect, useRef } from "react"
import { Maximize2 } from "lucide-react"
import { useReducedMotion } from "framer-motion"

import { LinhaColorida } from "@/components/code-terminal"
import type { Corpo } from "@/components/placa/corpos"
import { useDigitacao } from "@/components/placa/usar-digitacao"
import { ABAS_DO_CONSOLE, useLinguagemDoConsole } from "@/components/placa/usar-linguagem-do-console"
import { anosDeExperiencia, EMPRESA_ATUAL } from "@/lib/career"
import type { Secao } from "@/lib/placa"
import { ENTRELINHA, FONTE_CQW } from "@/lib/console-janela"
import { criarSnippets } from "@/lib/terminal-snippets"

/**
 * O modulo de console (UART0): o arquivo na placa, legivel, sem clique.
 *
 * Esta peca trocou de lugar com o pente de memoria, e a troca e a correcao.
 * Na faixa de baixo ela tinha 5.0 unidades de altura — 13.9 linhas — para
 * arquivos de 35 e 38 linhas, entao mostrava o comeco e parava; pior, parava
 * no meio de uma declaracao. Na coluna a direita do socket ela tem 9.6.
 *
 * A primeira versao dessa coluna encolhia a fonte ate o arquivo inteiro caber
 * sem rolagem: 0.46cqw, que numa placa de 1746px da 8 pixels. Nao se le, e o
 * sintoma foi "o F# nao consegue finalizar" — ele finalizava em 7.3s, mas a
 * ultima linha era pequena demais para alguem ver chegar. Agora o corpo volta
 * a 0.58cqw, trinta e uma linhas aparecem de uma vez e as outras sete rolam.
 * Ver o arquivo todo e nao conseguir ler nao e ver o arquivo todo.
 *
 * A caixa que ganhou era do Skills, e foi de la que ela saiu porque o Skills
 * ABRE PAINEL: o modulo dele e um resumo, e resumo cabe em qualquer tamanho.
 * O console nao tinha para onde abrir sem exigir um clique. A caixa alta
 * pertence a peca que precisa dela.
 *
 * O painel continua existindo, e agora e opcional em vez de obrigatorio: no
 * celular a placa nao e desenhada, e ele e o unico caminho ate o codigo; no
 * desktop ele e o "maior, para ler com calma" — 13px contra os ~7px da placa
 * num laptop. Quem abre e o controle de maximizar no cabecalho, e nao a
 * moldura, porque as abas C#/F# ja sao botoes e botao dentro de botao e HTML
 * invalido.
 *
 * O seletor e o unico motivo de existirem DUAS versoes do codigo.
 * `lib/terminal-snippets.ts` e explicito: "nao sao dois conteudos diferentes,
 * e o mesmo perfil escrito em duas linguagens — por isso vale comparar".
 * Comparar exige trocar, e trocar e uma acao.
 *
 * Trocar re-dispara a digitacao sozinho: `useDigitacao` depende do texto, e o
 * texto muda com a linguagem.
 *
 * Sozinho num arquivo porque e a unica peca cujo conteudo nao e DADO do
 * portfolio — nao e contagem, data nem lista, e codigo-fonte — e porque
 * `corpos.tsx` passou de 300 linhas quando ela entrou (regra 01).
 */


/**
 * Teto de tempo ate a ultima linha aparecer.
 *
 * No ritmo natural de `atrasoDe` o arquivo inteiro leva ~15s, que e o que o
 * terminal do Hero gasta e la esta certo — la a digitacao E o conteudo. Aqui
 * ela e um componente entre doze, e quinze segundos olhando um arquivo pela
 * metade era a reclamacao original dita de outro jeito. `useDigitacao` escala
 * o ritmo inteiro para caber neste orcamento, sem achatar a variacao.
 */
const DURACAO_DA_DIGITACAO_MS = 6000

/**
 * Pausa entre a ultima tecla e a volta ao topo.
 *
 * Existe para a chegada ser VISTA: rebobinar no instante em que a ultima linha
 * aparece apaga justamente o quadro que prova que terminou — que era a duvida
 * de quem olhou ("parece que nao consegue finalizar").
 */
const PAUSA_ANTES_DE_REBOBINAR_MS = 1400

export default function CorpoTerminal({ t, aoAbrir }: Corpo & { aoAbrir: (secao: Secao) => void }) {
  /* A linguagem mora no provedor e nao aqui: o painel le a MESMA escolha, para
     maximizar nao trocar o arquivo no caminho. */
  const { linguagem, setLinguagem } = useLinguagemDoConsole()

  const snippets = criarSnippets({
    nome: "Vinicius Rossado",
    cargo: t("seniorEngineer"),
    empresa: EMPRESA_ATUAL.nome,
    anos: anosDeExperiencia(),
  })
  const snippet = snippets.find((s) => s.id === linguagem) ?? snippets[0]

  /* O arquivo inteiro, linhas em branco inclusive. Antes elas eram filtradas
     porque a janela tinha altura para treze linhas e gastar tres com vao a
     deixava pela metade; com 9.6 unidades de altura o respiro entre as
     declaracoes cabe, e e metade do que faz F# parecer F#.

     `lib/console-janela.ts` guarda a conta de quanto cabe, derivada do
     footprint da peca, e um teste a roda sobre estes snippets: linha a mais ou
     linha mais longa reprova antes de aparecer cortada na tela. */
  const { linhas: visiveis, digitando } = useDigitacao(
    snippet.linhas.join("\n"),
    DURACAO_DA_DIGITACAO_MS,
  )

  /*
    A janela acompanha o cursor enquanto digita e rebobina quando acaba.

    Sao as duas metades da mesma resposta a "parece que nao consegue
    finalizar". Acompanhar resolve a duvida: sem isso a digitacao passa da
    trigesima primeira linha e segue fora de vista, entao o que se ve e uma
    janela parada enquanto algo invisivel acontece. Rebobinar resolve o
    repouso: parar embaixo deixa o modulo exibindo um meio-arquivo que comeca
    no meio de uma declaracao, que e exatamente a aparencia de quebrado que
    esta peca passou duas rodadas corrigindo.

    `scrollTop` direto e nao `scrollIntoView`: aquele rola TODOS os ancestrais
    roláveis, e num modulo dentro da placa isso move a pagina inteira.
  */
  const area = useRef<HTMLPreElement>(null)
  const reduzido = useReducedMotion()

  useEffect(() => {
    const el = area.current
    if (!el) return

    if (digitando) {
      el.scrollTop = el.scrollHeight
      return
    }

    const volta = setTimeout(() => {
      el.scrollTo({ top: 0, behavior: reduzido ? "auto" : "smooth" })
    }, PAUSA_ANTES_DE_REBOBINAR_MS)
    return () => clearTimeout(volta)
  }, [digitando, visiveis.length, reduzido])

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
        <span className="ml-auto flex shrink-0 items-center gap-[0.2cqw]">
          {ABAS_DO_CONSOLE.map((aba) => (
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

          {/* Maximizar: o unico jeito de ler o arquivo inteiro. Separado das
              abas por uma regua porque nao e uma terceira aba — as abas trocam
              O QUE se le, este troca ONDE. */}
          <button
            type="button"
            onClick={() => aoAbrir("codigo")}
            title={t("placaAbrir")}
            aria-label={`${t("placaAbrir")} — ${snippet.arquivo}`}
            className="ml-[0.3cqw] rounded-[0.1cqw] border-l border-amber-200/15 py-[0.1cqw] pl-[0.5cqw] pr-[0.1cqw] text-slate-400 transition-colors hover:text-amber-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-400"
          >
            <Maximize2 className="h-[0.72cqw] w-[0.72cqw]" aria-hidden="true" />
          </button>
        </span>
      </div>

      <pre
        ref={area}
        /* `overflow-y-scroll` e nao `auto`: o F# tem 38 linhas e 31 aparecem, e
           reservar a calha SEMPRE mantem a largura constante — com `auto` a
           barra nasceria no meio da digitacao, na trigesima segunda linha, e o
           texto saltaria de lado bem na hora em que alguem esta lendo.
           `overscroll-contain` impede que a rolagem vaze para a pagina quando
           chega ao fim — numa placa que ocupa a janela inteira, vazar ali
           significa a placa inteira pular. A barra fica fina e discreta
           (`[&::-webkit-scrollbar]`), porque terminal tem barra de rolagem mas
           ela nao e o assunto. */
        className="min-h-0 flex-1 overflow-y-scroll overflow-x-hidden overscroll-contain px-[0.35cqw] py-[0.35cqw] font-mono text-slate-300 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-amber-200/25 [&::-webkit-scrollbar]:w-[0.35cqw] [&::-webkit-scrollbar]:bg-transparent"
        /* Em `style` e nao em classe do Tailwind porque os dois numeros sao a
           MESMA coisa que `lib/console-janela.ts` usa para decidir se o
           arquivo cabe. Escritos aqui como `text-[0.46cqw]`, a conta e o
           desenho seriam dois literais livres para divergir, e a divergencia
           apareceria como codigo cortado, nao como teste vermelho. */
        style={{ fontSize: `${FONTE_CQW}cqw`, lineHeight: ENTRELINHA }}
      >
        {visiveis.map((linha, i) => (
          /* `whitespace-pre` e nao `truncate`: aquele traz `white-space: nowrap`,
             que COLAPSA sequencias de espaco — a indentacao do codigo vinha
             sendo comida desde a primeira versao do modulo, e em C#, que e mais
             aninhado, o resultado era um bloco de linhas todas rentes a
             esquerda. Corta o excesso sem reticencias, que num terminal e o
             comportamento certo. */
          <div
            key={i}
            /*
              `whitespace-pre-wrap` com recuo pendente, e nao `pre` cortando.

              A versao anterior era `overflow-hidden whitespace-pre`: a linha
              longa sumia na direita, em silencio. Isso era defensavel enquanto
              a janela nao rolava e o corpo era medido para caber tudo; deixou
              de ser quando o corpo subiu. Com 56 colunas uteis, as sete linhas
              do C# que passam disso voltariam a ser cortadas — o defeito
              original desta peca.

              Rolar na horizontal seria a outra saida, e e pior: no vertical a
              proxima linha esta sempre no mesmo lugar, no horizontal cada
              linha tem seu ponto de corte e ler vira procurar. Quebrando, o
              eixo continua sendo um so e nada fica escondido.

              `text-indent` negativo com `padding-left` igual: a primeira linha
              comeca na margem (os dois se anulam) e so a continuacao recua.
              Sem isso a quebra de uma linha ja indentada vira outra linha de
              codigo plausivel, que e pior que a quebra aparecer.

              `whitespace-pre-wrap` e nao `pre-line`: aquele preserva sequencia
              de espacos, e e a indentacao do codigo.
            */
            className="whitespace-pre-wrap"
            style={{ textIndent: "-2.5ch", paddingLeft: "2.5ch" }}
          >
            {/* Linha vazia precisa de altura: sem o espaco o `div` colapsa e o
                respiro que elas existem para dar some junto. */}
            {linha ? <LinhaColorida line={linha} lang={linguagem} /> : " "}
            {digitando && i === visiveis.length - 1 ? (
              <span className="ml-[0.05cqw] inline-block h-[0.7cqw] w-[0.16cqw] animate-pulse align-[-0.08cqw] bg-amber-300" />
            ) : null}
          </div>
        ))}
      </pre>
    </div>
  )
}
