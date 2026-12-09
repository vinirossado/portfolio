import { describe, expect, test } from "vitest"

import { BARRAMENTOS, PECAS, type Peca } from "./placa"
import { ancora, caixa, centro, colisoes, foraDaGrade, pecaPorId, rotasDoBarramento, validarPlaca } from "./placa-geometria"
import { pontosDoPath } from "./trilha"

const peca = (parcial: Partial<Peca> & Pick<Peca, "id" | "x" | "y" | "w" | "h">): Peca => ({
  papel: "cpu",
  silk: "U0",
  rotuloKey: "about",
  ...parcial,
})

describe("a PLACA de verdade", () => {
  /*
    Este e o teste que justifica o modulo. `lib/placa.ts` e coordenada digitada
    a mao: 11 footprints e 9 rotas conferidos no olho. Olho confere uma vez, na
    tarde em que escreveu; o teste confere em todo commit.
  */
  test("nenhuma peca invade outra", () => {
    expect(validarPlaca().colisoes).toEqual([])
  })

  test("nenhuma peca escapa da grade", () => {
    expect(validarPlaca().fora).toEqual([])
  })

  test("cada destino aparece no maximo uma vez", () => {
    const destinos = PECAS.map((p) => p.destino).filter((d): d is string => Boolean(d))
    expect(new Set(destinos).size).toBe(destinos.length)
  })

  test("todo barramento liga pecas que existem", () => {
    const ids = new Set(PECAS.map((p) => p.id))
    for (const b of BARRAMENTOS) {
      expect(ids.has(b.de), `${b.id}.de`).toBe(true)
      expect(ids.has(b.para), `${b.id}.para`).toBe(true)
    }
  })

  /*
    A invariante que o roteamento a mao promete: trilha nao passa por cima de
    peca. Amostra cada segmento de decimo em decimo de unidade e pergunta se o
    ponto cai ESTRITAMENTE dentro de algum footprint — estritamente porque a
    ancora mora na borda da propria peca, e borda e onde a trilha tem de
    encostar.

    E mais barato do que um roteador com desvio de obstaculo e responde a mesma
    pergunta: se um dia eu mexer numa coordenada e a trilha entrar numa peca,
    isto reprova antes de eu abrir o navegador.
  */
  test("nenhuma trilha atravessa um footprint", () => {
    const dentro = (x: number, y: number, p: Peca) => {
      const b = caixa(p)
      return x > b.x1 && x < b.x2 && y > b.y1 && y < b.y2
    }

    for (const barramento of BARRAMENTOS) {
      for (const rota of rotasDoBarramento(barramento)) {
        const pontos = pontosDoPath(rota)
        for (let i = 1; i < pontos.length; i++) {
          const a = pontos[i - 1]
          const b = pontos[i]
          const passos = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 0.1))
          for (let k = 0; k <= passos; k++) {
            const x = a.x + ((b.x - a.x) * k) / passos
            const y = a.y + ((b.y - a.y) * k) / passos
            const invadida = PECAS.find((p) => dentro(x, y, p))
            expect(invadida?.id, `${barramento.id} em (${x.toFixed(2)}, ${y.toFixed(2)})`).toBeUndefined()
          }
        }
      }
    }
  })
})

describe("caixa e centro", () => {
  test("a caixa e o footprint em coordenadas absolutas", () => {
    expect(caixa(peca({ id: "a", x: 2, y: 3, w: 4, h: 6 }))).toEqual({ x1: 2, y1: 3, x2: 6, y2: 9 })
  })

  test("o centro e o meio do footprint", () => {
    expect(centro(peca({ id: "a", x: 2, y: 3, w: 4, h: 6 }))).toEqual({ x: 4, y: 6 })
  })
})

describe("ancora", () => {
  const p = peca({ id: "a", x: 2, y: 2, w: 4, h: 4 })

  /* Quatro lados e um dominio fechado de quatro casos: enumerar sai mais curto
     e mais exaustivo do que escolher um representante (regra 04). */
  test.each([
    ["topo", { x: 4, y: 2 }],
    ["baixo", { x: 4, y: 6 }],
    ["esq", { x: 2, y: 4 }],
    ["dir", { x: 6, y: 4 }],
  ] as const)("sem desvio, no meio da borda %s", (lado, esperado) => {
    expect(ancora(p, lado)).toEqual(esperado)
  })

  /*
    A regra do desvio: ele anda AO LONGO da borda, nunca para fora dela. E o que
    permite tres trilhas paralelas saindo da mesma face; se o desvio vazasse
    para o eixo normal, o barramento de memoria sairia de dentro do socket.
  */
  test.each([
    ["topo", { x: 5, y: 2 }],
    ["baixo", { x: 5, y: 6 }],
    ["esq", { x: 2, y: 5 }],
    ["dir", { x: 6, y: 5 }],
  ] as const)("com desvio, anda so ao longo da borda %s", (lado, esperado) => {
    expect(ancora(p, lado, 1)).toEqual(esperado)
  })
})

describe("pecaPorId", () => {
  test("acha a peca pelo id", () => {
    expect(pecaPorId("cpu").papel).toBe("cpu")
  })

  /* Particao invalida: id que nao existe. Devolver `undefined` aqui faria a
     trilha sair com NaN em vez de falhar. */
  test("rejeita id inexistente", () => {
    expect(() => pecaPorId("fonte-de-ruido")).toThrow(RangeError)
  })
})

describe("colisoes", () => {
  const em = (id: string, x: number, y: number, w = 2, h = 2) => peca({ id, x, y, w, h })

  /*
    Particoes por tipo de arranjo, incluindo as duas que importam: ENCOSTAR e
    valido e INVADIR nao. O par existe porque a diferenca entre os dois e um `<`
    contra um `<=`, que nenhuma particao sozinha encontra.
  */
  test.each([
    ["nenhuma peca", [], 0],
    ["uma peca so", [em("a", 0, 0)], 0],
    ["pecas distantes", [em("a", 0, 0), em("b", 10, 10)], 0],
    ["pecas encostando pela borda", [em("a", 0, 0), em("b", 2, 0)], 0],
    ["invasao de um decimo", [em("a", 0, 0), em("b", 1.9, 0)], 1],
    ["footprints identicos", [em("a", 0, 0), em("b", 0, 0)], 1],
    ["tres pecas na mesma area", [em("a", 0, 0), em("b", 1, 0), em("c", 1, 1)], 3],
  ])("%s", (_nome, pecas, esperado) => {
    expect(colisoes(pecas)).toHaveLength(esperado)
  })

  test("o par nomeia as duas pecas", () => {
    expect(colisoes([em("a", 0, 0), em("b", 1, 1)])).toEqual([["a", "b"]])
  })
})

describe("foraDaGrade", () => {
  const grade = { largura: 10, altura: 10 } as const

  /*
    Fronteira em cada uma das quatro bordas: encostar na borda e valido, passar
    um decimo nao. Quatro bordas porque a condicao tem quatro termos, e um
    operador trocado em qualquer um deles passaria pelos outros tres.
  */
  test.each([
    ["dentro", peca({ id: "a", x: 1, y: 1, w: 2, h: 2 }), []],
    ["encostada nas quatro bordas", peca({ id: "a", x: 0, y: 0, w: 10, h: 10 }), []],
    ["um decimo a esquerda", peca({ id: "a", x: -0.1, y: 1, w: 2, h: 2 }), ["a"]],
    ["um decimo acima", peca({ id: "a", x: 1, y: -0.1, w: 2, h: 2 }), ["a"]],
    ["um decimo a direita", peca({ id: "a", x: 8.1, y: 1, w: 2, h: 2 }), ["a"]],
    ["um decimo abaixo", peca({ id: "a", x: 1, y: 8.1, w: 2, h: 2 }), ["a"]],
  ])("%s", (_nome, p, esperado) => {
    expect(foraDaGrade([p], grade)).toEqual(esperado)
  })
})

describe("rotasDoBarramento", () => {
  const pecas = [peca({ id: "a", x: 0, y: 0, w: 2, h: 2 }), peca({ id: "b", x: 6, y: 6, w: 2, h: 2 })]
  const base = { id: "t", silk: "T", de: "a", deLado: "dir", para: "b", paraLado: "esq", estilo: "hv" } as const

  test("sem faixas declaradas devolve uma rota", () => {
    expect(rotasDoBarramento(base, pecas)).toHaveLength(1)
  })

  test("tres faixas devolvem tres rotas distintas", () => {
    const rotas = rotasDoBarramento({ ...base, faixas: 3 }, pecas)
    expect(new Set(rotas).size).toBe(3)
  })

  /* Faixa impar passa pelo centro; a do meio e identica a rota sem faixa. */
  test("a faixa do meio coincide com a rota unica", () => {
    expect(rotasDoBarramento({ ...base, faixas: 3 }, pecas)[1]).toBe(rotasDoBarramento(base, pecas)[0])
  })

  /* Fronteira: 1 e o menor numero de faixas valido, 0 e o primeiro invalido. */
  test("uma faixa e valida", () => {
    expect(rotasDoBarramento({ ...base, faixas: 1 }, pecas)).toHaveLength(1)
  })

  test.each([
    ["zero faixas", 0],
    ["faixas fracionarias", 2.5],
  ])("rejeita %s", (_nome, faixas) => {
    expect(() => rotasDoBarramento({ ...base, faixas }, pecas)).toThrow(RangeError)
  })
})
