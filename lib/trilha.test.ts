import fc from "fast-check"
import { describe, expect, test } from "vitest"

import { atraso, chanfrar, paraPath, pontosDoPath, trilha, vertices, type Estilo, type Ponto } from "./trilha"

/*
  Coordenada inteira e chanfro em meias unidades nas propriedades, e isso e
  deliberado: `paraPath` arredonda em 3 casas, e com essas duas restricoes todo
  numero que o path emite e multiplo de 0.25. Entao `toBe` exato vale, e as
  assercoes falham por geometria em vez de falharem por ponto flutuante — que
  seria um teste afirmando sobre o IEEE 754, nao sobre a trilha.
*/
const coord = fc.integer({ min: -100, max: 100 })
const ponto = fc.record({ x: coord, y: coord })
const chanfro = fc.integer({ min: 0, max: 10 }).map((n) => n / 2)
const estilo = fc.constantFrom<Estilo>("hv", "vh", "hvh", "vhv")

const ESTILOS: Estilo[] = ["hv", "vh", "hvh", "vhv"]

const segmentos = (ps: Ponto[]) => ps.slice(1).map((p, i) => ({ dx: p.x - ps[i].x, dy: p.y - ps[i].y }))

describe("vertices", () => {
  /*
    Particoes por tipo de entrada, uma linha por classe: o canto unico de cada
    L, o dogleg de dois cantos, e os tres casos degenerados — mesmo ponto,
    colinear em X, colinear em Y. Os degenerados nao sao curiosidade: `limpar`
    existe por causa deles, e sem eles o path sairia com desvio de comprimento
    zero que o SVG desenha como ponto solto.
  */
  test.each([
    ["L horizontal-vertical", { x: 0, y: 0 }, { x: 4, y: 6 }, "hv" as Estilo, [{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 6 }]],
    ["L vertical-horizontal", { x: 0, y: 0 }, { x: 4, y: 6 }, "vh" as Estilo, [{ x: 0, y: 0 }, { x: 0, y: 6 }, { x: 4, y: 6 }]],
    ["dogleg em pe", { x: 0, y: 0 }, { x: 4, y: 6 }, "hvh" as Estilo, [{ x: 0, y: 0 }, { x: 2, y: 0 }, { x: 2, y: 6 }, { x: 4, y: 6 }]],
    ["dogleg deitado", { x: 0, y: 0 }, { x: 4, y: 6 }, "vhv" as Estilo, [{ x: 0, y: 0 }, { x: 0, y: 3 }, { x: 4, y: 3 }, { x: 4, y: 6 }]],
    ["mesmo ponto", { x: 2, y: 2 }, { x: 2, y: 2 }, "hv" as Estilo, [{ x: 2, y: 2 }]],
    ["colinear em X", { x: 0, y: 0 }, { x: 5, y: 0 }, "hvh" as Estilo, [{ x: 0, y: 0 }, { x: 5, y: 0 }]],
    ["colinear em Y", { x: 0, y: 0 }, { x: 0, y: 5 }, "vhv" as Estilo, [{ x: 0, y: 0 }, { x: 0, y: 5 }]],
  ])("%s", (_nome, de, para, est, esperado) => {
    expect(vertices(de, para, est)).toEqual(esperado)
  })

  /* Particao invalida: coordenada que nao e numero. Sem isto a trilha sai com
     "NaN" dentro do atributo `d` e o SVG some sem erro nenhum. */
  test.each([
    ["NaN em de.x", { x: Number.NaN, y: 0 }, { x: 1, y: 1 }],
    ["Infinity em para.y", { x: 0, y: 0 }, { x: 1, y: Number.POSITIVE_INFINITY }],
  ])("rejeita %s", (_nome, de, para) => {
    expect(() => vertices(de, para, "hv")).toThrow(RangeError)
  })
})

describe("chanfrar", () => {
  test("troca o canto por um segmento de 45 graus", () => {
    const corte = chanfrar([{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 4 }], 1)
    expect(corte).toEqual([{ x: 0, y: 0 }, { x: 3, y: 0 }, { x: 4, y: 1 }, { x: 4, y: 4 }])
  })

  test.each([
    ["sem canto nenhum", [{ x: 0, y: 0 }, { x: 4, y: 0 }]],
    ["ponto unico", [{ x: 0, y: 0 }]],
  ])("devolve intacto quando nao ha o que chanfrar: %s", (_nome, pontos) => {
    expect(chanfrar(pontos, 2)).toEqual(pontos)
  })

  /*
    Fronteira do corte, nas duas direcoes. A perna vale 4, entao metade e 2:
    2 e o ultimo chanfro honrado como pedido, e 2.5 e o primeiro que a funcao
    precisa cortar — e cortado da exatamente o mesmo resultado de 2. 1.9 existe
    na tabela para provar que o corte em 2 nao e um platô que comecou antes.
  */
  const emL: Ponto[] = [{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 4 }]
  test("chanfro igual a metade da perna e o ultimo honrado", () => {
    expect(chanfrar(emL, 2)).toEqual([{ x: 0, y: 0 }, { x: 2, y: 0 }, { x: 4, y: 2 }, { x: 4, y: 4 }])
  })
  test("acima da metade da perna o corte e limitado, nao estourado", () => {
    expect(chanfrar(emL, 2.5)).toEqual(chanfrar(emL, 2))
  })
  test("abaixo da metade da perna o chanfro vale como pedido", () => {
    expect(chanfrar(emL, 1.9)).not.toEqual(chanfrar(emL, 2))
  })

  /* Fronteira do dominio do chanfro: 0 e valido (canto vivo), o primeiro
     negativo nao e. */
  test("chanfro 0 mantem o canto vivo", () => {
    expect(chanfrar(emL, 0)).toEqual(emL)
  })
  test.each([
    ["negativo", -0.5],
    ["NaN", Number.NaN],
  ])("rejeita chanfro %s", (_nome, valor) => {
    expect(() => chanfrar(emL, valor)).toThrow(RangeError)
  })
})

describe("paraPath", () => {
  test("lista vazia nao gera atributo", () => {
    expect(paraPath([])).toBe("")
  })

  test("escreve M no primeiro ponto e L no resto", () => {
    expect(paraPath([{ x: 1, y: 2 }, { x: 3, y: 4 }])).toBe("M 1 2 L 3 4")
  })

  /* `-0` serializaria como "-0" e faria duas trilhas geometricamente iguais
     virarem strings diferentes. */
  /* Particao vazia do caminho de volta: string sem numero nenhum devolve lista
     vazia em vez de estourar. E o caso que o `?? []` protege. */
  test("path sem numero volta como lista vazia", () => {
    expect(pontosDoPath("")).toEqual([])
    expect(pontosDoPath("M")).toEqual([])
  })

  test("normaliza zero negativo", () => {
    expect(paraPath([{ x: -0, y: 0 }])).toBe("M 0 0")
  })
})

describe("deslocMeio", () => {
  const de = { x: 0, y: 0 }
  const para = { x: 8, y: 6 }

  /* O meio do dogleg anda; as pontas nao. E o que torna duas faixas do mesmo
     barramento paralelas no trecho do meio em vez de sobrepostas. */
  test("desloca a perna do meio de um dogleg em pe", () => {
    expect(vertices(de, para, "hvh", 1)).toEqual([
      { x: 0, y: 0 },
      { x: 5, y: 0 },
      { x: 5, y: 6 },
      { x: 8, y: 6 },
    ])
  })

  test("desloca a perna do meio de um dogleg deitado", () => {
    expect(vertices(de, para, "vhv", 1)).toEqual([
      { x: 0, y: 0 },
      { x: 0, y: 4 },
      { x: 8, y: 4 },
      { x: 8, y: 6 },
    ])
  })

  /* Particao dos estilos sem perna do meio: o argumento existe mas nao tem
     onde agir, e tem de ser ignorado em vez de deslocar a rota inteira. */
  test.each([["hv"], ["vh"]] as const)("estilo %s ignora o deslocamento", (est) => {
    expect(vertices(de, para, est, 3)).toEqual(vertices(de, para, est))
  })

  test.each([
    ["NaN", Number.NaN],
    ["Infinity", Number.POSITIVE_INFINITY],
  ])("rejeita deslocamento %s", (_nome, valor) => {
    expect(() => vertices(de, para, "hvh", valor)).toThrow(RangeError)
  })
})

describe("trilha — propriedades", () => {
  /*
    Categoria 6, difícil provar e fácil verificar: eu nao recalculo a rota, so
    confiro que ela comeca e termina onde foi pedido. E a propriedade que pega o
    erro mais caro possivel aqui — trilha que nao encosta na peca.
  */
  test("os extremos sao preservados", () => {
    fc.assert(
      fc.property(ponto, ponto, estilo, chanfro, coord, (de, para, est, ch, meio) => {
        const ps = pontosDoPath(trilha(de, para, est, ch, meio))
        expect(ps[0]).toEqual(de)
        expect(ps[ps.length - 1]).toEqual(para)
      }),
    )
  })

  /*
    Categoria 3, invariante: e a regra que o modulo inteiro existe para manter.
    Todo segmento e horizontal, vertical, ou exatamente 45 graus — nunca um
    angulo qualquer, que e o que delataria a placa como desenho.
  */
  test("todo segmento e H, V ou exatamente 45 graus", () => {
    fc.assert(
      fc.property(ponto, ponto, estilo, chanfro, coord, (de, para, est, ch, meio) => {
        for (const { dx, dy } of segmentos(pontosDoPath(trilha(de, para, est, ch, meio)))) {
          expect(dx === 0 || dy === 0 || Math.abs(dx) === Math.abs(dy)).toBe(true)
        }
      }),
    )
  })

  /*
    Categoria 1, caminhos diferentes e mesmo destino: `hv` de A para B e `vh` de
    B para A sao a mesma trilha percorrida ao contrario. Vale tambem para o
    chanfro, porque o corte usa a metade de CADA perna e e simetrico nas duas.
  */
  test("hv de ida e vh de volta sao a mesma trilha invertida", () => {
    fc.assert(
      fc.property(ponto, ponto, chanfro, (a, b, ch) => {
        expect(pontosDoPath(trilha(a, b, "hv", ch))).toEqual(
          [...pontosDoPath(trilha(b, a, "vh", ch))].reverse(),
        )
      }),
    )
  })

  /*
    Categoria 7, o oraculo: com chanfro 0 a funcao inteira tem de concordar com
    a polilinha de Manhattan, que e a implementacao obvia e lenta de pensar.
  */
  test("com chanfro 0 os pontos sao a polilinha de Manhattan", () => {
    fc.assert(
      fc.property(ponto, ponto, estilo, (de, para, est) => {
        expect(pontosDoPath(trilha(de, para, est, 0))).toEqual(vertices(de, para, est))
      }),
    )
  })

  /*
    Categoria 3 outra vez: o chanfro corta canto, e cortar canto nunca pode
    empurrar a trilha para fora da area que ela ja ocupava. Esta e a propriedade
    que pegaria o chanfro invertendo de sinal.
  */
  test("o chanfro nunca escapa da caixa da polilinha", () => {
    fc.assert(
      fc.property(ponto, ponto, estilo, chanfro, (de, para, est, ch) => {
        const crus = vertices(de, para, est)
        const cortada = pontosDoPath(trilha(de, para, est, ch))
        const limites = (ps: Ponto[]) => ({
          x1: Math.min(...ps.map((p) => p.x)),
          x2: Math.max(...ps.map((p) => p.x)),
          y1: Math.min(...ps.map((p) => p.y)),
          y2: Math.max(...ps.map((p) => p.y)),
        })
        const a = limites(crus)
        const b = limites(cortada)
        expect(b.x1 >= a.x1 && b.x2 <= a.x2 && b.y1 >= a.y1 && b.y2 <= a.y2).toBe(true)
      }),
    )
  })

  /* Determinismo: um `Math.random` ou um `Date.now()` que entrasse aqui
     quebraria a hidratacao do export estatico em silencio. */
  test("a mesma entrada devolve a mesma string", () => {
    fc.assert(
      fc.property(ponto, ponto, estilo, chanfro, (de, para, est, ch) => {
        expect(trilha(de, para, est, ch)).toBe(trilha(de, para, est, ch))
      }),
    )
  })

  test.each(ESTILOS)("o chanfro padrao nao exige argumento: %s", (est) => {
    expect(trilha({ x: 0, y: 0 }, { x: 8, y: 8 }, est)).toBe(
      trilha({ x: 0, y: 0 }, { x: 8, y: 8 }, est, 1),
    )
  })
})

describe("atraso", () => {
  test("e estavel para o mesmo id", () => {
    expect(atraso("mem")).toBe(atraso("mem"))
  })

  test("ids diferentes nao caem todos na mesma fatia", () => {
    const fatias = new Set(["mem", "pcie", "dmi", "pwr", "clk", "iobus", "sw", "pwrsw", "v12"].map((id) => atraso(id)))
    expect(fatias.size).toBeGreaterThan(1)
  })

  /* Invariante: o atraso cai sempre em uma fatia de `intervalo`, dentro da
     janela. Vale para string vazia e para id longo — o hash nao tem caso
     especial, mas o gerador cobre os dois. */
  test("cai sempre numa fatia dentro da janela", () => {
    fc.assert(
      fc.property(fc.string(), fc.integer({ min: 1, max: 12 }), (id, passos) => {
        const d = atraso(id, passos, 0.5)
        expect(d).toBeGreaterThanOrEqual(0)
        expect(d).toBeLessThan(passos * 0.5)
        expect((d / 0.5) % 1).toBe(0)
      }),
    )
  })

  /* Fronteira de `passos`: 1 e o menor valido e so pode devolver 0; 0 e o
     primeiro invalido. */
  test("com um passo so o atraso e sempre zero", () => {
    expect(atraso("qualquer", 1)).toBe(0)
  })

  test.each([
    ["passos 0", 0, 0.5],
    ["passos fracionario", 1.5, 0.5],
    ["intervalo negativo", 3, -1],
  ])("rejeita %s", (_nome, passos, intervalo) => {
    expect(() => atraso("x", passos, intervalo)).toThrow(RangeError)
  })
})
