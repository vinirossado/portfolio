import type { Ponto } from "@/lib/trilha"

/**
 * Os componentes discretos: os bichinhos de dois terminais espalhados por todo
 * vao de uma placa.
 *
 * Existem porque a serigrafia sozinha mentia. `R111` impresso num espaco vazio
 * nao e textura, e um rotulo sem rotulado — e numa placa de verdade cada
 * designador aponta para um corpo soldado ali do lado. Dar corpo a eles e o
 * que transforma o vao de "fundo decorado" em "regiao de montagem".
 *
 * A letra manda na forma, e nao o contrario: R resistor, C capacitor, L
 * indutor, U circuito integrado, J conector, D diodo. Cada um desenhado como o
 * de verdade, inclusive a faixa de catodo do diodo e a polaridade do
 * capacitor.
 */

export type TipoDiscreto = "R" | "C" | "L" | "U" | "J" | "D"

export type Discreto = {
  x: number
  y: number
  tipo: TipoDiscreto
  /** O designador impresso ao lado: `R111`, `C42`. */
  codigo: string
  /** Deitado ou em pe. Placa de verdade tem os dois, e sempre num dos eixos. */
  horizontal: boolean
}

const TIPOS: TipoDiscreto[] = ["R", "C", "U", "J", "L", "D"]

/**
 * Hash FNV-1a.
 *
 * Determinismo obrigatorio e nao preferencia: o site e `output: 'export'`, o
 * HTML sai no build e o React rehidrata no cliente. `Math.random` aqui daria
 * divergencia de hidratacao — e a placa se remontaria diferente a cada
 * recarga, que e o oposto de parecer um objeto fabricado.
 */
function hash(semente: string): number {
  let h = 2166136261
  for (let i = 0; i < semente.length; i++) {
    h ^= semente.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h)
}

/**
 * Escolhe quais celulas livres recebem componente, e qual.
 *
 * `densidade` e de quantas em quantas celulas sai um componente: 1 povoa
 * tudo, 7 deixa respirar. Nao e porcentagem de proposito — com passo inteiro a
 * distribuicao fica regular, que e como uma placa e montada, e nao aglomerada
 * como sairia de um sorteio.
 */
export function discretos(celulas: Ponto[], densidade = 3): Discreto[] {
  if (!Number.isInteger(densidade) || densidade < 1) {
    throw new RangeError("discretos: densidade precisa ser inteiro >= 1")
  }

  return celulas
    .filter((_, i) => i % densidade === 0)
    .map((celula, i) => {
      const semente = `${celula.x}:${celula.y}`
      const h = hash(semente)
      const tipo = TIPOS[i % TIPOS.length]
      return {
        x: celula.x,
        y: celula.y,
        tipo,
        codigo: `${tipo}${(h % 180) + 1}`,
        horizontal: h % 2 === 0,
      }
    })
}
