import { trilha } from "@/lib/trilha"
import {
  BARRAMENTOS,
  GRADE,
  AREA_DAS_PECAS,
  GRADE_LARGA,
  MARCAS,
  MARCAS_DA_EXTENSAO,
  ORNAMENTOS,
  PECAS,
  type Barramento,
  type Footprint,
  type Grade,
  type Lado,
  type Peca,
} from "@/lib/placa"
import type { Ponto } from "@/lib/trilha"

const finito = (n: number) => Number.isFinite(n)

/**
 * O que se DERIVA da topologia: ancoras de trilha, rotas e validacao.
 *
 * Separado de lib/placa.ts pela mesma divisao que o repo ja usa entre
 * lib/projetos.ts e quem desenha projeto: la mora o dado escrito a mao, aqui
 * mora a conta sobre ele. Juntos passavam de 300 linhas (regra 01) sem que o
 * arquivo tivesse uma responsabilidade so.
 */

export { AREA_DAS_PECAS, BARRAMENTOS, GRADE, GRADE_LARGA, MARCAS, MARCAS_DA_EXTENSAO, ORNAMENTOS, PECAS }

/** Distancia entre trilhas paralelas do mesmo barramento, em unidades. */
const PASSO_DA_FAIXA = 0.42

/* Aceita qualquer footprint, e nao so `Peca`: dissipador tambem ocupa area,
   e a conta e a mesma. */
export const caixa = (p: Footprint) => ({ x1: p.x, y1: p.y, x2: p.x + p.w, y2: p.y + p.h })

export const centro = (p: Peca): Ponto => ({ x: p.x + p.w / 2, y: p.y + p.h / 2 })

/**
 * O ponto onde a trilha encosta na peca.
 *
 * `desvio` anda ao longo da borda, nunca para fora dela: em borda vertical ele
 * mexe em Y, em borda horizontal mexe em X. E o que permite tres trilhas
 * paralelas saindo da mesma face sem cada uma precisar de coordenada propria.
 */
export function ancora(p: Peca, lado: Lado, desvio = 0): Ponto {
  const c = centro(p)
  const b = caixa(p)
  switch (lado) {
    case "topo":
      return { x: c.x + desvio, y: b.y1 }
    case "baixo":
      return { x: c.x + desvio, y: b.y2 }
    case "esq":
      return { x: b.x1, y: c.y + desvio }
    case "dir":
      return { x: b.x2, y: c.y + desvio }
  }
}

export function pecaPorId(id: string, pecas: Peca[] = PECAS): Peca {
  const achada = pecas.find((p) => p.id === id)
  if (!achada) throw new RangeError(`placa: nao existe peca com id "${id}"`)
  return achada
}

/**
 * Os pares de pecas cujos footprints se sobrepoem.
 *
 * Encostar e valido (duas pecas podem dividir uma borda); invadir um unico
 * decimo de unidade nao e. Daí o `<` e nao o `<=` — e a fronteira que o teste
 * cobre nas duas direcoes.
 */
export function colisoes(pecas: Peca[] = PECAS): Array<[string, string]> {
  const pares: Array<[string, string]> = []
  for (let i = 0; i < pecas.length; i++) {
    for (let j = i + 1; j < pecas.length; j++) {
      const a = caixa(pecas[i])
      const b = caixa(pecas[j])
      const cruza = a.x1 < b.x2 && b.x1 < a.x2 && a.y1 < b.y2 && b.y1 < a.y2
      if (cruza) pares.push([pecas[i].id, pecas[j].id])
    }
  }
  return pares
}

/** Ids das pecas que escapam da grade. */
export function foraDaGrade(pecas: Peca[] = PECAS, grade: Grade = GRADE): string[] {
  return pecas
    .filter((p) => {
      const b = caixa(p)
      return b.x1 < 0 || b.y1 < 0 || b.x2 > grade.largura || b.y2 > grade.altura
    })
    .map((p) => p.id)
}

export function validarPlaca(pecas: Peca[] = PECAS, grade: Grade = GRADE) {
  return { colisoes: colisoes(pecas), fora: foraDaGrade(pecas, grade) }
}

/**
 * Os `d` de um barramento — um por faixa, centrados na ancora pedida.
 *
 * Numero impar de faixas: uma passa pelo centro. Par: elas se distribuem em
 * volta dele. Os dois casos saem da mesma formula.
 */
export function rotasDoBarramento(b: Barramento, pecas: Peca[] = PECAS, chanfro = 0.9): string[] {
  const de = pecaPorId(b.de, pecas)
  const para = pecaPorId(b.para, pecas)
  const faixas = b.faixas ?? 1
  if (!Number.isInteger(faixas) || faixas < 1) {
    throw new RangeError(`placa: barramento "${b.id}" com faixas invalidas`)
  }

  return Array.from({ length: faixas }, (_, i) => {
    const offset = (i - (faixas - 1) / 2) * PASSO_DA_FAIXA
    return trilha(
      ancora(de, b.deLado, (b.deDesvio ?? 0) + offset),
      ancora(para, b.paraLado, (b.paraDesvio ?? 0) + offset),
      b.estilo,
      chanfro,
      /* O mesmo deslocamento vai para a perna do meio: sem isso as faixas de um
         dogleg se sobrepoem no trecho horizontal (ver lib/trilha.ts). */
      offset,
    )
  })
}

/**
 * Os centros das celulas de grade onde NAO ha peca — onde cabe serigrafia.
 *
 * Placa de verdade e coberta de designadores de referencia (R21, C104, J3) em
 * todo espaco vago, e e esse ruido impresso que faz o substrato parecer
 * fabricado em vez de desenhado. Para espalha-los sem colidir com peca, o
 * desenho precisa saber onde ha vao — e essa e uma pergunta sobre a topologia,
 * nao sobre o SVG, entao a resposta mora aqui.
 *
 * `margem` infla cada footprint antes do teste: serigrafia colada na borda da
 * peca parece legenda dela, e nao marcacao do substrato.
 */
export function celulasLivres(
  ocupantes: Footprint[] = [...PECAS, ...ORNAMENTOS, ...MARCAS],
  grade: Grade = GRADE,
  passo = 1,
  margem = 0.45,
): Ponto[] {
  if (!finito(passo) || passo <= 0) {
    throw new RangeError("celulasLivres: passo precisa ser um numero finito > 0")
  }
  if (!finito(margem) || margem < 0) {
    throw new RangeError("celulasLivres: margem precisa ser um numero finito >= 0")
  }

  const caixas = ocupantes.map(caixa)
  const livres: Ponto[] = []

  for (let y = passo / 2; y < grade.altura; y += passo) {
    for (let x = passo / 2; x < grade.largura; x += passo) {
      const ocupada = caixas.some(
        (b) => x > b.x1 - margem && x < b.x2 + margem && y > b.y1 - margem && y < b.y2 + margem,
      )
      if (!ocupada) livres.push({ x, y })
    }
  }

  return livres
}

/**
 * As celulas livres da EXTENSAO: a placa que sobra dos lados da area de pecas.
 *
 * Mesmo calculo de `celulasLivres`, so que sobre a grade larga e com a area
 * das pecas inteira marcada como ocupada — o que esta dentro dela ja foi
 * resolvido pelo censo normal, e repetir ali produziria componente discreto
 * por cima de peca.
 *
 * Passo maior que o do miolo (1.3 contra 1) por um motivo que nao e estetico:
 * cada celula vira SVG no HTML de todo visitante, inclusive de quem nunca vai
 * ver aquela coordenada. Area esparsa pede componente esparso — o que tambem
 * e verdade na placa de verdade.
 */
/**
 * Folga entre a area de pecas e o primeiro componente da extensao.
 *
 * Existe por causa do CORTE. A faixa visivel da extensao depende da largura da
 * tela: num 16:9 sobra cerca de uma unidade de cada lado da area de pecas, e o
 * componente que nascia colado ali aparecia partido ao meio pela borda da
 * placa — lido como renderizacao quebrada, nao como aresta de board.
 *
 * Com a folga, tela estreita mostra uma faixa de placa LIMPA (so hachura), que
 * e uma margem; e tela larga mostra os componentes inteiros, mais para fora.
 */
const FOLGA_DA_EXTENSAO = 2.5

export function celulasDaExtensao(passo = 1.3, margem = 0.6): Ponto[] {
  const areaComFolga = {
    x: AREA_DAS_PECAS.x - FOLGA_DA_EXTENSAO,
    y: AREA_DAS_PECAS.y,
    w: AREA_DAS_PECAS.w + FOLGA_DA_EXTENSAO * 2,
    h: AREA_DAS_PECAS.h,
  }

  return celulasLivres([areaComFolga, ...MARCAS_DA_EXTENSAO], GRADE_LARGA, passo, margem).filter(
    /* A borda da grade larga nunca aparece: o `slice` corta antes. O que
       importa e nao nascer colado na area das pecas, e disso a margem acima ja
       cuida. */
    (c) => c.y > 1.2 && c.y < GRADE_LARGA.altura - 1.2,
  )
}
