"use client"

import { LinhaColorida } from "@/components/code-terminal"
import { useLanguage } from "@/components/language-provider"
import { Folha } from "@/components/placa/paineis/base"
import { ABAS_DO_CONSOLE, useLinguagemDoConsole } from "@/components/placa/usar-linguagem-do-console"
import { anosDeExperiencia, EMPRESA_ATUAL } from "@/lib/career"
import { criarSnippets } from "@/lib/terminal-snippets"

/**
 * O codigo em tamanho de leitura: os dois arquivos inteiros, parados.
 *
 * E a quinta versao deste painel. O painel chegou a ser REMOVIDO entre a
 * quarta e esta, e a justificativa de entao continua valendo para o que ele
 * era: F# sozinho, sem seletor, repetindo o que o modulo ja mostrava. O que
 * mudou nao foi a opiniao, foi a medida — o modulo cabe 13.9 linhas e os
 * arquivos tem 31 e 32, e nenhum slot da placa comporta 32 linhas de 65
 * colunas em corpo legivel. O modulo mostra o comeco; aqui se le o resto.
 *
 * As quatro tentativas anteriores, e o que cada uma errou:
 *
 * 1. `CodeTerminal` com as duas abas: metade do conteudo escondido atras de
 *    uma aba — mas isso era verdade quando o MODULO nao tinha seletor. Hoje
 *    voce ja escolheu a linguagem antes de abrir, e a aba daqui e literalmente
 *    a MESMA escolha (`useLinguagemDoConsole`), nao uma pergunta nova.
 * 2. As duas linguagens lado a lado: espaco igual para duas coisas quando so
 *    uma e o assunto. Continua errado, e por isso aqui elas se alternam.
 * 3. F# digitando: a digitacao voce acabou de ver no modulo, foi o que te fez
 *    clicar. E para o painel nao tremer enquanto cresce, a altura das linhas
 *    era reservada de saida — entao ele abria com um retangulo quase vazio.
 * 4. Nenhum painel: resolveu a redundancia criando o truncamento.
 *
 * A animacao mora no MODULO, que e onde ela chama a atencao; o painel e onde o
 * codigo se le. Sao papeis diferentes, nao a mesma coisa em dois tamanhos.
 *
 * `max-w-2xl` (672px) e nao a largura cheia do painel: a linha mais longa e a
 * do C#, com 65 caracteres, que a 13px dao ~510px. Numa janela de 1024px o
 * codigo ocuparia metade e o resto seria fundo escuro.
 *
 * Janela escura nos dois temas, pelo mesmo motivo do modulo: `LinhaColorida`
 * pinta com paleta de terminal, escolhida contra fundo escuro.
 */


export default function PainelCodigo() {
  const { t } = useLanguage()
  /* A mesma escolha do modulo, nos dois sentidos: abrir mantem o arquivo que
     voce estava lendo, e trocar aqui deixa a placa trocada quando o painel
     fecha. */
  const { linguagem, setLinguagem } = useLinguagemDoConsole()

  const snippets = criarSnippets({
    nome: "Vinicius Rossado",
    cargo: t("seniorEngineer"),
    empresa: EMPRESA_ATUAL.nome,
    anos: anosDeExperiencia(),
  })
  const snippet = snippets.find((s) => s.id === linguagem) ?? snippets[0]

  /* As linhas que o modulo NAO mostrou, contadas sobre a mesma base que ele
     usa (sem as brancas): e a resposta a pergunta que fez a pessoa clicar. */
  const total = snippet.linhas.filter((linha) => linha.trim()).length

  return (
    <Folha resumo={`UART0 · ${snippet.arquivo} · ${total} LOC`}>
      <section className="mx-auto max-w-2xl overflow-hidden rounded-lg border border-amber-200/15 bg-navy-900 shadow-lg">
        <header className="flex items-center gap-2 border-b border-amber-200/15 px-3 py-2">
          <span className="flex gap-1" aria-hidden="true">
            {["bg-red-400/70", "bg-amber-400/70", "bg-emerald-400/70"].map((cor) => (
              <span key={cor} className={`h-2 w-2 rounded-full ${cor}`} />
            ))}
          </span>
          <h3 className="truncate font-mono text-[11px] uppercase tracking-[0.14em] text-amber-200/60">
            {snippet.arquivo}
          </h3>

          {/* As mesmas abas do modulo, na mesma ordem e no mesmo canto: abrir o
              painel nao pode parecer ter trocado de ferramenta. */}
          <span className="ml-auto flex shrink-0 gap-1">
            {ABAS_DO_CONSOLE.map((aba) => (
              <button
                key={aba.id}
                type="button"
                onClick={() => setLinguagem(aba.id)}
                aria-pressed={linguagem === aba.id}
                className={`rounded px-2 py-0.5 font-mono text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-400 ${
                  linguagem === aba.id
                    ? "bg-amber-300/20 text-amber-200"
                    : "text-slate-400 hover:bg-amber-300/10 hover:text-amber-200/80"
                }`}
              >
                {aba.rotulo}
              </button>
            ))}
          </span>
        </header>

        <pre className="rolagem-fina overflow-x-auto px-4 py-4 font-mono text-[13px] leading-[1.7] text-slate-300">
          {snippet.linhas.map((linha, i) => (
            <div key={i}>
              {/* Linha vazia precisa de altura: sem o espaco o `div` colapsa e
                  o respiro do codigo some. Aqui elas ficam, ao contrario do
                  modulo — e a diferenca entre caber e se ler. */}
              {linha ? <LinhaColorida line={linha} lang={linguagem} /> : " "}
            </div>
          ))}
        </pre>
      </section>
    </Folha>
  )
}
