import fc from "fast-check"
import { describe, expect, test } from "vitest"

import { chanfrar, serpentina, type Ponto } from "./trilha"

/*
  Separado de `trilha.test.ts` quando aquele arquivo passou de 300 linhas
  (regra 01) — e a divisao e por assunto e nao por tamanho: ali sao rotas de
  barramento, aqui e o meandro de casamento de comprimento, que e uma forma e
  nao um caminho.

  Mesma disciplina de ponto flutuante do arquivo irmao: coordenada inteira e
  chanfro em fracao binaria, para `toBe` exato falhar por geometria e nao por
  IEEE 754.
*/
const coord = fc.integer({ min: -100, max: 100 })

const segmentos = (ps: Ponto[]) => ps.slice(1).map((p, i) => ({ dx: p.x - ps[i].x, dy: p.y - ps[i].y }))

describe("serpentina", () => {
  const de = { x: 0, y: 0 }

  /* Cada volta rende quatro vertices (sobe, atravessa, desce, segue), mais os
     dois extremos. E a conta que permite afirmar sobre a forma sem desenhar. */
  test.each([
    ["uma volta", 1, 6],
    ["quatro voltas", 4, 18],
  ])("%s", (_nome, voltas, esperado) => {
    expect(serpentina(de, { x: 8, y: 0 }, { voltas })).toHaveLength(esperado)
  })

  test("as corcovas alternam de lado", () => {
    const desvios = serpentina(de, { x: 8, y: 0 }, { voltas: 2, amplitude: 1 }).map((p) => p.y)
    expect(desvios).toEqual([0, 0, 1, 1, 0, 0, -1, -1, 0, 0])
  })

  /* O mesmo meandro no eixo vertical: a conta e escrita uma vez e serve para
     os dois, entao o teste do segundo eixo e o que prova isso. */
  test("funciona no eixo vertical", () => {
    const desvios = serpentina(de, { x: 0, y: 8 }, { voltas: 2, amplitude: 1 }).map((p) => p.x)
    expect(desvios).toEqual([0, 0, 1, 1, 0, 0, -1, -1, 0, 0])
  })

  test("os extremos sao preservados", () => {
    fc.assert(
      /* `dx` comeca em 1: comprimento zero e particao INVALIDA (a tabela de
         rejeicao cobre "pontos iguais"), entao o gerador da propriedade tem de
         ficar dentro do dominio valido. */
      fc.property(coord, coord, fc.integer({ min: 1, max: 100 }), fc.integer({ min: 1, max: 8 }), (x, y, dx, voltas) => {
        const inicio = { x, y }
        const fim = { x: x + dx, y }
        const pontos = serpentina(inicio, fim, { voltas, amplitude: 1 })
        expect(pontos[0]).toEqual(inicio)
        expect(pontos[pontos.length - 1]).toEqual(fim)
      }),
    )
  })

  /* Invariante: o meandro alonga a trilha SEM alargar o corredor que ela
     ocupa. Estourar a amplitude e como um barramento invadir o vizinho. */
  test("nunca desvia mais que a amplitude", () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 8 }), fc.integer({ min: 1, max: 20 }), (voltas, a) => {
        const amplitude = a / 4
        for (const p of serpentina(de, { x: 20, y: 0 }, { voltas, amplitude })) {
          expect(Math.abs(p.y)).toBeLessThanOrEqual(amplitude)
        }
      }),
    )
  })

  /* Particoes invalidas. A diagonal e a que importa: meandro em diagonal nao
     existe em placa, e aceitar um aqui so adiaria o erro para o desenho. */
  test.each([
    ["pontos em diagonal", { x: 4, y: 4 }, { voltas: 2, amplitude: 1 }],
    ["pontos iguais", { x: 0, y: 0 }, { voltas: 2, amplitude: 1 }],
    ["zero voltas", { x: 8, y: 0 }, { voltas: 0, amplitude: 1 }],
    ["voltas fracionarias", { x: 8, y: 0 }, { voltas: 1.5, amplitude: 1 }],
    ["amplitude zero", { x: 8, y: 0 }, { voltas: 2, amplitude: 0 }],
    ["amplitude negativa", { x: 8, y: 0 }, { voltas: 2, amplitude: -1 }],
  ])("rejeita %s", (_nome, para, opcoes) => {
    expect(() => serpentina(de, para, opcoes)).toThrow(RangeError)
  })

  /* Fronteira da amplitude: o primeiro valor valido e qualquer positivo; zero
     ja cai na tabela acima como invalido. */
  test("amplitude minima positiva e valida", () => {
    expect(() => serpentina(de, { x: 8, y: 0 }, { voltas: 1, amplitude: 0.01 })).not.toThrow()
  })

  /*
    Depois do chanfro vale a mesma regra do resto do modulo. Chanfro 0.25 e nao
    0.4 pela disciplina declarada no topo do arquivo: a assercao e de igualdade
    EXATA entre |dx| e |dy|, e 0.4 nao tem representacao binaria — o corte sai
    0.3999999999999999 e o teste reprovaria por IEEE 754, nao por geometria.
  */
  test("chanfrada, todo segmento e H, V ou 45 graus", () => {
    const pontos = chanfrar(serpentina(de, { x: 16, y: 0 }, { voltas: 4, amplitude: 1 }), 0.25)
    for (const { dx, dy } of segmentos(pontos)) {
      expect(dx === 0 || dy === 0 || Math.abs(dx) === Math.abs(dy)).toBe(true)
    }
  })
})
