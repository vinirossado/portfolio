import fc from "fast-check"
import { describe, expect, test } from "vitest"

import { discretos } from "./discretos"
import { celulasLivres } from "./placa-geometria"
import type { Ponto } from "./trilha"

const celula = (x: number, y: number): Ponto => ({ x, y })
const grade = (n: number) => Array.from({ length: n }, (_, i) => celula(i, 0))

describe("discretos", () => {
  /*
    Particoes por quantidade de entrada. A lista vazia importa: ela e o que
    acontece se um dia a placa ficar tao cheia que nao sobre vao, e a resposta
    certa e "nenhum componente", nao um erro.
  */
  test.each([
    ["lista vazia", [], 3, 0],
    ["uma celula", [celula(1, 1)], 3, 1],
    ["densidade 1 povoa tudo", grade(12), 1, 12],
    ["densidade 3 pega uma em tres", grade(12), 3, 4],
    ["densidade maior que a lista devolve a primeira", grade(4), 10, 1],
  ])("%s", (_nome, celulas, densidade, esperado) => {
    expect(discretos(celulas, densidade)).toHaveLength(esperado)
  })

  /* Fronteira da densidade: 1 e a menor valida, 0 e a primeira invalida. */
  test("densidade 1 e valida", () => {
    expect(() => discretos(grade(3), 1)).not.toThrow()
  })

  test.each([
    ["zero", 0],
    ["negativa", -2],
    ["fracionaria", 1.5],
  ])("rejeita densidade %s", (_nome, densidade) => {
    expect(() => discretos(grade(3), densidade)).toThrow(RangeError)
  })

  /*
    A propriedade que o modulo inteiro existe para garantir. O site e
    `output: 'export'`: o HTML sai no build e o cliente rehidrata. Se a escolha
    de tipo, codigo ou orientacao variasse entre as duas execucoes, o React
    acusaria divergencia e a placa se remontaria diferente a cada recarga.
  */
  test("a mesma entrada devolve exatamente a mesma saida", () => {
    fc.assert(
      fc.property(
        fc.array(fc.record({ x: fc.integer({ min: 0, max: 40 }), y: fc.integer({ min: 0, max: 40 }) }), {
          maxLength: 30,
        }),
        fc.integer({ min: 1, max: 6 }),
        (celulas, densidade) => {
          expect(discretos(celulas, densidade)).toEqual(discretos(celulas, densidade))
        },
      ),
    )
  })

  /* Invariante: o componente nasce NA celula que o gerou. Deslocar aqui o
     poria por cima de peca, que e o que `celulasLivres` existe para evitar. */
  test("cada componente fica na celula que o originou", () => {
    const celulas = [celula(2, 3), celula(5, 8), celula(9, 1)]
    expect(discretos(celulas, 1).map((d) => ({ x: d.x, y: d.y }))).toEqual(celulas)
  })

  /* O codigo impresso tem de combinar com a forma desenhada: `C42` com corpo
     de resistor seria o tipo de erro que quem reconhece a placa ve de longe. */
  test("o codigo comeca pela letra do tipo", () => {
    for (const d of discretos(grade(24), 1)) {
      expect(d.codigo.startsWith(d.tipo)).toBe(true)
    }
  })

  test("os seis tipos aparecem", () => {
    expect(new Set(discretos(grade(24), 1).map((d) => d.tipo)).size).toBe(6)
  })

  /* Sobre a PLACA real: tem de sair componente, senao a camada e um no-op. */
  test("a PLACA real recebe componentes", () => {
    expect(discretos(celulasLivres()).length).toBeGreaterThan(15)
  })
})
