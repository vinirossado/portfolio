import fc from "fast-check"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"

import {
  anosDeExperiencia,
  anosDesde,
  CARREIRA_INICIO,
  EMPRESA_ATUAL,
  segmentosDaCarreira,
  TRAJETORIA,
  type Passagem,
} from "./career"

/* Um instante fixo para TODO este arquivo. As duas funcoes leem o relogio, e
   sem fixa-lo cada assercao seria sobre o dia em que o teste rodou. */
const AGORA = new Date("2026-11-27T12:00:00.000Z")

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(AGORA)
})
afterEach(() => vi.useRealTimers())

const UM_MES_MS = (365.25 / 12) * 24 * 60 * 60 * 1000
const haMeses = (n: number) => new Date(AGORA.getTime() - n * UM_MES_MS).toISOString()

describe("anosDeExperiencia", () => {
  test("conta os anos desde o inicio da carreira", () => {
    expect(anosDeExperiencia()).toBe(2026 - CARREIRA_INICIO)
  })

  /* O valor vira do ano do calendario, entao a fronteira e a virada do ano.
     Dois casos: o ultimo instante que ainda vale 9, e o primeiro que vale 10. */
  test.each([
    ["ultimo instante de 2026", "2026-12-31T23:59:59.999Z", 9],
    ["primeiro instante de 2027", "2027-01-01T00:00:00.000Z", 10],
  ])("na virada do ano: %s", (_nome, instante, esperado) => {
    vi.setSystemTime(new Date(instante))
    expect(anosDeExperiencia()).toBe(esperado)
  })
})

describe("anosDesde", () => {
  /*
    Particoes por tipo de entrada. Cada linha e uma classe de equivalencia, nao
    um exemplo escolhido: passado distante, passado recente, o proprio instante,
    e futuro — que acontece de verdade se alguem registrar uma data de inicio
    que ainda nao chegou.
  */
  test.each([
    ["dois anos atras", haMeses(24), 2],
    ["seis meses atras", haMeses(6), 0.5],
    ["o proprio instante", AGORA.toISOString(), 0],
    ["no futuro", new Date(AGORA.getTime() + 12 * UM_MES_MS).toISOString(), -1],
  ])("%s", (_nome, iso, esperado) => {
    expect(anosDesde(iso)).toBeCloseTo(esperado, 10)
  })

  /*
    Fronteira do arredondamento para meses inteiros: o ultimo valor que ainda
    conta como 0 mes e o primeiro que ja conta como 1. O comentario em
    career.ts diz que o arredondamento e POR MES, e e essa linha que a
    hidratacao depende — servidor e cliente so concordam se o valor nao mudar
    entre o build e a visita.
  */
  test.each([
    ["logo abaixo de meio mes ainda e zero", 0.49, 0],
    ["logo acima de meio mes ja e um mes", 0.51, 1 / 12],
  ])("%s", (_nome, meses, esperado) => {
    expect(anosDesde(haMeses(meses))).toBeCloseTo(esperado, 10)
  })

  test("data ilegivel devolve NaN em vez de um numero plausivel", () => {
    expect(anosDesde("nao e uma data")).toBeNaN()
  })

  /*
    Propriedade, categoria 3 do catalogo (algumas coisas nunca mudam): o
    resultado multiplicado por 12 e SEMPRE inteiro.

    Nao e detalhe de formatacao. O site e `output: 'export'`: o HTML sai no
    build e o cliente recalcula ao abrir. Um valor continuo divergiria entre os
    dois e quebraria a hidratacao — a largura da barra sairia diferente. Em
    meses inteiros o numero so muda uma vez por mes.
  */
  test("o valor e sempre um numero inteiro de meses", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -5000, max: 20000 }).map((dias) =>
          new Date(AGORA.getTime() - dias * 24 * 60 * 60 * 1000).toISOString(),
        ),
        (iso) => {
          const meses = anosDesde(iso) * 12
          return Number.isInteger(Math.round(meses * 1e9) / 1e9)
        },
      ),
      { numRuns: 500 },
    )
  })
})

describe("EMPRESA_ATUAL", () => {
  /* Nao e teste de dado: `inicio` alimenta anosDesde em cinco skills, e uma
     data ilegivel ali faria todas mostrarem NaN sem erro nenhum. */
  test("a data de inicio e legivel", () => {
    expect(Number.isNaN(new Date(EMPRESA_ATUAL.inicio).getTime())).toBe(false)
  })
})

describe("segmentosDaCarreira", () => {
  const passagem = (empresa: string, de: number): Passagem => ({ empresa, de })

  /*
    Particoes por tipo de trajetoria. A de uma passagem so importa porque e o
    caso em que nao existe "proxima" para fechar o segmento — ele fecha no ano
    final, e esse ramo nao e exercitado por nenhuma trajetoria maior.
  */
  test("uma passagem so ocupa a barra inteira", () => {
    expect(segmentosDaCarreira(2026, [passagem("A", 2017)])).toEqual([
      { empresa: "A", de: 2017, ate: 2026, fracao: 1 },
    ])
  })

  test("o fim de uma passagem e o inicio da seguinte", () => {
    expect(segmentosDaCarreira(2026, [passagem("B", 2022), passagem("A", 2018)])).toEqual([
      { empresa: "A", de: 2018, ate: 2022, fracao: 0.5 },
      { empresa: "B", de: 2022, ate: 2026, fracao: 0.5 },
    ])
  })

  test("devolve do mais antigo para o mais novo", () => {
    expect(segmentosDaCarreira().map((s) => s.empresa)).toEqual(
      [...TRAJETORIA].reverse().map((p) => p.empresa),
    )
  })

  /* Invariante da barra: as fracoes cobrem a largura inteira, sem sobra nem
     falta. E o que permite desenhar com flex-grow e nenhuma conta no JSX. */
  test("as fracoes somam um", () => {
    fc.assert(
      fc.property(
        fc.uniqueArray(fc.integer({ min: 1990, max: 2025 }), { minLength: 1, maxLength: 12 }),
        (anos) => {
          const trajetoria = [...anos].sort((a, b) => b - a).map((de, i) => passagem(`E${i}`, de))
          const soma = segmentosDaCarreira(2026, trajetoria).reduce((t, s) => t + s.fracao, 0)
          expect(soma).toBeCloseTo(1, 10)
        },
      ),
    )
  })

  test("a TRAJETORIA real comeca no inicio da carreira", () => {
    expect(segmentosDaCarreira()[0].de).toBe(CARREIRA_INICIO)
  })

  /* A regressao que o `anoFracionarioAtual` conserta: a passagem atual comecou
     no ano corrente, entao com o ano cheio ela media zero — e era justamente a
     unica pintada em ambar na barra. */
  test("a passagem atual tem largura visivel", () => {
    expect(segmentosDaCarreira().at(-1)?.fracao).toBeGreaterThan(0)
  })

  test("a TRAJETORIA real termina na empresa atual", () => {
    const ultimo = segmentosDaCarreira().at(-1)
    expect(ultimo?.empresa).toBe(EMPRESA_ATUAL.nome)
  })

  /* Fronteira do ano final: um ano depois do inicio e o menor valido; o
     proprio ano de inicio e o primeiro invalido, porque a barra teria largura
     zero e a fracao sairia como divisao por zero. */
  test("um ano de carreira e a menor barra valida", () => {
    expect(segmentosDaCarreira(2018, [passagem("A", 2017)])[0].fracao).toBe(1)
  })

  test.each([
    ["trajetoria vazia", 2026, []],
    ["fora de ordem", 2026, [passagem("A", 2018), passagem("B", 2022)]],
    ["ano final igual ao inicio", 2017, [passagem("A", 2017)]],
    ["ano final antes do inicio", 2016, [passagem("A", 2017)]],
  ])("rejeita %s", (_nome, ate, trajetoria) => {
    expect(() => segmentosDaCarreira(ate, trajetoria)).toThrow(RangeError)
  })
})
