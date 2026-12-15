import exportado from "@/lib/livros-apple.json"

/**
 * A estante que o portfolio mostra.
 *
 * Duas fontes, com donos diferentes e de proposito:
 *
 * - `lib/livros-apple.json` e da MAQUINA. Sai de `scripts/exportar-livros.mjs`,
 *   que le o Apple Books local. Ninguem edita a mao.
 * - `ESTANTE`, aqui embaixo, e SUA. Decide o que foi lido, o que vai ao ar e
 *   qual e o titulo de verdade.
 *
 * A divisao nao e burocracia, e o que o dado exige. Medido na biblioteca real:
 * de 157 titulos, 1 estava marcado como terminado e nenhum tinha capa. O que o
 * Apple Books guarda com confianca e `ZREADINGPROGRESS`, e progresso nao e
 * conclusao — ninguem fecha um livro em 100.0%, e ha livro terminado que o app
 * nunca viu porque foi lido em papel.
 *
 * Por isso "lido" nao e derivado de porcentagem nenhuma. Um limiar automatico
 * acertaria alguns e mentiria sobre o resto, e um portfolio que mente sobre o
 * que a pessoa leu e pior que um portfolio sem a secao.
 */

export type EstadoDoLivro = "lendo" | "lido"

export type Livro = {
  id: string
  titulo: string
  autor: string | null
  estado: EstadoDoLivro
  /** 0 a 1. Ausente quando o livro nao passou pelo Apple Books. */
  progresso?: number
}

/**
 * Uma entrada da estante.
 *
 * Com `id`: o livro veio do Apple Books, e titulo e autor saem do export.
 * Sem `id`: o livro e so seu — papel, outro app, outra conta.
 *
 * `titulo` e `autor` sobrescrevem o export quando presentes, e e assim que se
 * conserta um titulo que veio como nome de arquivo. Consertar no JSON seria
 * consertar no lugar errado: ele e o espelho do app e a proxima exportacao
 * sobrescreve.
 */
export type NaEstante = {
  /** O `id` em `lib/livros-apple.json`. Rode `npm run livros` para ver a lista. */
  id?: string
  titulo?: string
  autor?: string
  estado: EstadoDoLivro
}

/**
 * O QUE EDITAR. Uma linha por livro, e so o que estiver aqui vai ao ar.
 *
 * Lista de permissao e nao de bloqueio: biblioteca pessoal nao vira publica
 * por omissao. Tirar um livro do site e apagar a linha.
 *
 * ```ts
 * { id: "roadside-picnic", estado: "lendo" },
 * { id: "enablingmicroservicesuccess", titulo: "Enabling Microservice Success", estado: "lido" },
 * { titulo: "Clean Architecture", autor: "Robert C. Martin", estado: "lido" },
 * ```
 */
export const ESTANTE: NaEstante[] = []

/**
 * Junta as duas fontes no que o site mostra.
 *
 * Pura e com as listas injetaveis para dar teste: e o unico lugar do modulo
 * onde existe regra, e e onde um erro apareceria como "o site diz que eu li um
 * livro que eu nao li".
 */
export function livrosDoPortfolio(
  estante: NaEstante[] = ESTANTE,
  doApple: Array<{ id: string; titulo: string; autor: string | null; progresso: number }> =
    exportado.livros,
): Livro[] {
  const porId = new Map(doApple.map((l) => [l.id, l]))

  const montados = estante.map((entrada): Livro | null => {
    const doApp = entrada.id ? porId.get(entrada.id) : undefined

    /*
      Entrada com `id` que nao existe mais no export e erro silencioso: o livro
      sumiria do site sem ninguem perceber, porque uma estante menor nao
      chama atencao. Devolver `null` aqui faz o teste pegar.
    */
    if (entrada.id && !doApp) return null

    const titulo = entrada.titulo ?? doApp?.titulo
    if (!titulo) return null

    return {
      id: entrada.id ?? identificador(titulo),
      titulo,
      autor: entrada.autor ?? doApp?.autor ?? null,
      estado: entrada.estado,
      progresso: doApp?.progresso,
    }
  })

  /* Lidos primeiro, e dentro de cada grupo o mais avancado antes: a estante
     mostra o que foi concluido, nao o que foi comecado. */
  return montados
    .filter((l): l is Livro => l !== null)
    .sort(
      (a, b) =>
        Number(b.estado === "lido") - Number(a.estado === "lido") ||
        (b.progresso ?? 1) - (a.progresso ?? 1),
    )
}

/** Os ids da estante que nao existem mais no export — entradas orfas. */
export function orfaos(
  estante: NaEstante[] = ESTANTE,
  doApple: Array<{ id: string }> = exportado.livros,
): string[] {
  const existentes = new Set(doApple.map((l) => l.id))
  return estante.map((e) => e.id).filter((id): id is string => Boolean(id) && !existentes.has(id!))
}

/** Mesmo slug que `scripts/exportar-livros.mjs` gera, para livros so seus. */
function identificador(titulo: string) {
  return titulo
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48)
}
