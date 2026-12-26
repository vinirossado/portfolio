import type { ReactNode } from "react"

/**
 * As barrinhas que fazem as pecas lerem como instrumento em vez de item de
 * menu: percentual de linguagem no GitHub, tempo de uma skill, fatia de uma
 * passagem na carreira.
 *
 * Mora separado de `corpos.tsx` porque tres pecas diferentes desenham a mesma
 * forma, e porque `corpos.tsx` passaria de 300 linhas com elas dentro
 * (regra 01).
 *
 * Tudo em `cqw`: ver a explicacao em `corpos.tsx`.
 */

/** Uma linha "rotulo — barra — valor". */
export function Barra({
  rotulo,
  fracao,
  valor,
  destaque = false,
  larguraDoValor = "2.6cqw",
}: {
  rotulo: string
  /** 0 a 1. Vem pronta de quem chama; esta funcao nao normaliza nada. */
  fracao: number
  valor: string
  destaque?: boolean
  /**
   * Largura da coluna do valor, dimensionada pelo MAIOR valor que quem chama
   * desenha — nao por um numero que sirva para todos.
   *
   * O default de 2.6cqw e o do VRM, que escreve `31%`. O Skills escreve `9a` e
   * herdava a mesma coluna: 2.6cqw de caixa para 0.75cqw de texto, com a
   * sobra do lado esquerdo porque o valor e alinhado a direita. Numa peca de
   * uma coluna isso e so folga; em duas colunas essa folga some entre a barra
   * e o valor, e o que sobra separando as colunas e o `gap` sozinho.
   *
   * Fixo e nao `w-fit` de proposito: os valores precisam alinhar entre linhas,
   * e coluna que encolhe com o conteudo desalinha a cada linha.
   */
  larguraDoValor?: string
}) {
  return (
    <div className="flex items-center gap-[0.4cqw]">
      <span className="w-[4.2cqw] shrink-0 truncate font-mono text-[0.68cqw] text-slate-600 dark:text-slate-300">
        {rotulo}
      </span>
      <span className="h-[0.42cqw] min-w-0 flex-1 overflow-hidden rounded-full bg-slate-300/60 dark:bg-navy-700">
        <span
          className={`block h-full rounded-full ${destaque ? "bg-amber-500 dark:bg-amber-300" : "bg-amber-600/60 dark:bg-amber-200/50"}`}
          style={{ width: `${Math.max(0, Math.min(1, fracao)) * 100}%` }}
        />
      </span>
      <span
        className="shrink-0 text-right font-mono text-[0.62cqw] tabular-nums text-amber-800/80 dark:text-amber-200/70"
        style={{ width: larguraDoValor }}
      >
        {valor}
      </span>
    </div>
  )
}

/**
 * A barra de tempo da carreira: um bloco por passagem, largura proporcional.
 *
 * `flexGrow` com a fracao e nao `width` em porcentagem — as fracoes somam 1 por
 * construcao (`segmentosDaCarreira`), entao o flex distribui sem sobra e sem
 * ninguem arredondar porcentagem no JSX.
 */
export function Trilho({
  segmentos,
  legenda,
}: {
  segmentos: Array<{ empresa: string; fracao: number }>
  legenda: ReactNode
}) {
  return (
    <div className="flex flex-col gap-[0.2cqw]">
      <div className="flex h-[0.7cqw] gap-[0.1cqw] overflow-hidden rounded-[0.08cqw]">
        {segmentos.map((s, i) => (
          <span
            key={s.empresa}
            title={s.empresa}
            style={{ flexGrow: s.fracao }}
            className={
              i === segmentos.length - 1
                ? "bg-amber-500 dark:bg-amber-300"
                : "bg-slate-400/50 dark:bg-navy-600"
            }
          />
        ))}
      </div>
      <div className="flex justify-between font-mono text-[0.58cqw] text-slate-500 dark:text-slate-400">
        {legenda}
      </div>
    </div>
  )
}
