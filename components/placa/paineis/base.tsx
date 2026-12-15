import type { CSSProperties, ReactNode } from "react"

/**
 * As pecas de tipografia dos paineis: a folha, o bloco, a barra e as etiquetas.
 *
 * Um painel aberto sobre a placa e um DATASHEET — cabecalho de identificacao,
 * blocos com regua, tabela alinhada a direita nos numeros. A secao da home e
 * uma pagina: titulo grande centralizado, cards generosos, respiro. As duas
 * estao certas no lugar delas; o que nao funciona e usar a segunda dentro da
 * primeira.
 *
 * Tamanhos em rem/px do Tailwind e NAO em `cqw`: o painel nao esta dentro do
 * container da placa, entao `cqw` resolveria contra a viewport e o texto
 * sairia minusculo no celular.
 */

/**
 * Data curta no idioma corrente.
 *
 * Vive aqui porque dois paineis precisam dela e o formato tem de ser o mesmo:
 * o `date` de um post do Medium chega como `"Sat, 05 Sep 2026 15:24:03 GMT"`,
 * o cabecalho cru do RSS, que ocupa tres linhas numa coluna de tabela e diz a
 * hora de publicacao a quem so queria saber o mes.
 *
 * Seguro contra divergencia de hidratacao porque os paineis so existem depois
 * do clique: nenhum deles entra no HTML do build.
 */
const LOCALES: Record<string, string> = { pt: "pt-BR", en: "en-GB", ru: "ru-RU", et: "et-EE" }

export function formatarData(valor: string | null, idioma: string) {
  if (!valor) return "—"
  const data = new Date(valor)
  if (Number.isNaN(data.getTime())) return valor
  return data.toLocaleDateString(LOCALES[idioma] ?? "en-GB", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  })
}

/*
  A hachura do substrato, repetida dentro do painel.

  O painel abria como uma folha branca por cima de uma placa — limpo, e sem
  nenhum parentesco com o lugar de onde veio. A mesma hachura cruzada em
  opacidade baixa resolve isso sem custar leitura: o olho registra a textura e
  continua lendo o texto por cima dela.

  Em CSS e nao em SVG porque aqui o conteudo e HTML; e a mesma figura que
  `substrato.tsx` desenha, dita na outra linguagem.
*/
const HACHURA: CSSProperties = {
  backgroundImage: [
    "repeating-linear-gradient(45deg, rgb(180 83 9 / 0.045) 0 1px, transparent 1px 15px)",
    "repeating-linear-gradient(-45deg, rgb(180 83 9 / 0.045) 0 1px, transparent 1px 15px)",
  ].join(", "),
}

/** A folha inteira: respiro padrao e a linha de resumo em serigrafia. */
export function Folha({ resumo, children }: { resumo: string; children: ReactNode }) {
  return (
    <div className="px-5 py-6 sm:px-8 sm:py-8" style={HACHURA}>
      <p className="font-mono text-xs uppercase tracking-[0.22em] text-amber-700/70 dark:text-amber-200/55">
        {resumo}
      </p>
      <div className="mt-6">{children}</div>
    </div>
  )
}

/** Um bloco com cabecalho em serigrafia, regua e um numero a direita. */
export function Bloco({
  titulo,
  meta,
  children,
  className = "",
}: {
  titulo: string
  meta?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section className={`mb-6 break-inside-avoid ${className}`}>
      {/* A via antes do titulo e a regua tracejada sao a trilha chegando no
          bloco: o mesmo vocabulario do cobre, em escala de texto. */}
      <header className="flex items-baseline justify-between gap-3 border-b border-dashed border-amber-700/35 pb-1 dark:border-amber-200/25">
        <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-amber-800 dark:text-amber-200">
          <span
            aria-hidden="true"
            className="h-2 w-2 shrink-0 rounded-full border border-amber-600/70 bg-amber-500/40 dark:border-amber-300/60 dark:bg-amber-300/30"
          />
          {titulo}
        </h3>
        {meta ? (
          <span className="shrink-0 font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">{meta}</span>
        ) : null}
      </header>
      <div className="mt-2">{children}</div>
    </section>
  )
}

/** Uma stack, em serigrafia, separada por ponto medio. */
export function Etiquetas({ itens, max = 8 }: { itens: string[]; max?: number }) {
  if (itens.length === 0) return null
  return (
    <p className="truncate font-mono text-[11px] uppercase tracking-wide text-amber-700/75 dark:text-amber-200/60">
      {itens.slice(0, max).join(" · ")}
    </p>
  )
}

/**
 * Uma linha "rotulo — barra — valor", com uma coluna extra opcional.
 *
 * `fracao` chega pronta de quem chama: normalizar aqui esconderia a decisao de
 * CONTRA O QUE a barra esta sendo medida, que muda por painel (o maior tempo
 * de skill, o maior percentual de linguagem).
 */
export function Medidor({
  rotulo,
  fracao,
  valor,
  extra,
  destaque = false,
}: {
  rotulo: string
  fracao: number
  valor: string
  extra?: ReactNode
  destaque?: boolean
}) {
  return (
    <li className="flex items-center gap-3 py-1.5">
      <span className="w-28 shrink-0 truncate text-sm text-slate-700 dark:text-slate-200">{rotulo}</span>

      <span className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-slate-300/60 dark:bg-navy-700">
        <span
          className={`block h-full rounded-full ${destaque ? "bg-amber-500 dark:bg-amber-300" : "bg-amber-600/55 dark:bg-amber-200/45"}`}
          style={{ width: `${Math.max(2, Math.min(100, fracao * 100))}%` }}
        />
      </span>

      <span className="w-9 shrink-0 text-right font-mono text-xs tabular-nums text-amber-800/80 dark:text-amber-200/70">
        {valor}
      </span>

      {extra ? (
        <span className="flex w-12 shrink-0 items-center justify-end gap-1 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
          {extra}
        </span>
      ) : null}
    </li>
  )
}

/**
 * A faixa de dedos dourados: a aresta de contato de um modulo.
 *
 * Mesma forma que `pinagem.tsx` desenha em SVG para os slots da placa, dita em
 * CSS para quem vive dentro do painel.
 */
export const DEDOS: CSSProperties = {
  backgroundImage:
    "repeating-linear-gradient(to right, rgb(217 119 6 / 0.85) 0 3px, transparent 3px 7px)",
}
