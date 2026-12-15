import { describe, expect, test } from "vitest"

import { AREA_DAS_PECAS, BARRAMENTOS, GRADE_LARGA, MARCAS, ORNAMENTOS, PECAS, type Peca } from "./placa"
import {
  ancora,
  caixa,
  celulasDaExtensao,
  celulasLivres,
  centro,
  colisoes,
  foraDaGrade,
  pecaPorId,
  rotasDoBarramento,
  validarPlaca,
} from "./placa-geometria"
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

  /* Duas pecas apontando para o mesmo lugar fariam a metafora mentir: o
     visitante clicaria em dois componentes diferentes e veria a mesma coisa. */
  /*
    Os ornamentos sao coordenada digitada a mao igual as pecas, entao levam o
    mesmo censo. Sem isto um dissipador poderia nascer por cima da CPU e so o
    olho pegaria.
  */
  test("nenhum ornamento invade uma peca", () => {
    expect(colisoes([...PECAS, ...ORNAMENTOS] as Peca[])).toEqual([])
  })

  test("nenhum ornamento escapa da grade", () => {
    expect(foraDaGrade(ORNAMENTOS as Peca[])).toEqual([])
  })

  test("cada secao aparece no maximo uma vez", () => {
    const secoes = PECAS.map((p) => p.secao).filter(Boolean)
    expect(new Set(secoes).size).toBe(secoes.length)
  })

  test("cada href aparece no maximo uma vez", () => {
    const hrefs = PECAS.map((p) => p.href).filter(Boolean)
    expect(new Set(hrefs).size).toBe(hrefs.length)
  })

  /* Uma peca ou abre uma secao, ou sai para um href, ou age na propria placa —
     nunca duas coisas. As tres sao tratadas por ramos diferentes em parte.tsx. */
  test("nenhuma peca tem secao e href ao mesmo tempo", () => {
    expect(PECAS.filter((p) => p.secao && p.href).map((p) => p.id)).toEqual([])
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
    /*
      A folga de 1e-9 nao e frouxidao: `caixa` calcula a borda como `y + h`, e
      4.2 + 8.4 da 12.600000000000001 em ponto flutuante. A ancora da trilha
      cai em 12.6 exato, que e MENOR que essa borda — entao sem a folga o ponto
      que esta sobre a borda e classificado como dentro dela, e o teste reprova
      um roteamento correto. A pergunta geometrica e "esta estritamente
      dentro", e em float ela precisa de tolerancia.
    */
    const FOLGA = 1e-9
    const dentro = (x: number, y: number, p: { x: number; y: number; w: number; h: number }) => {
      const b = caixa(p)
      return x > b.x1 + FOLGA && x < b.x2 - FOLGA && y > b.y1 + FOLGA && y < b.y2 - FOLGA
    }

    /*
      Dissipador entra no censo porque cobre a area: trilha por baixo dele
      sumiria do desenho sem sumir do codigo.

      FURO entra por um motivo mais forte: ele atravessa a placa. Trilha
      passando por dentro de um furo de fixacao nao e feio, e impossivel — e
      foi exatamente o que apareceu na tela antes de os furos virarem dado.

      Fiducial e serigrafia NAO entram: cruz de alinhamento e texto impresso
      convivem com cobre embaixo numa placa de verdade.
    */
    const ocupantes = [...PECAS, ...ORNAMENTOS, ...MARCAS.filter((m) => m.tipo === "furo")]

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
            const invadida = ocupantes.find((p) => dentro(x, y, p))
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

describe("celulasLivres", () => {
  const grade = { largura: 4, altura: 4 } as const

  /*
    Particoes por ocupacao do tabuleiro. A grade de 4x4 com passo 1 tem 16
    celulas, entao cada caso diz quantas sobram — contagem exata e nao "mais
    que zero", porque o que esta sendo verificado e a geometria do teste de
    ocupacao, nao a existencia dele.
  */
  test("sem peca nenhuma, toda celula e livre", () => {
    expect(celulasLivres([], grade, 1, 0)).toHaveLength(16)
  })

  test("peca cobrindo a grade inteira nao deixa celula", () => {
    const tudo = peca({ id: "a", x: 0, y: 0, w: 4, h: 4 })
    expect(celulasLivres([tudo], grade, 1, 0)).toHaveLength(0)
  })

  test("peca num quadrante tira as celulas daquele quadrante", () => {
    const quadrante = peca({ id: "a", x: 0, y: 0, w: 2, h: 2 })
    expect(celulasLivres([quadrante], grade, 1, 0)).toHaveLength(12)
  })

  /*
    Fronteira da margem: o centro da celula (1.5, 0.5) fica a 0.5 da borda
    direita de uma peca que vai ate x=1. Com margem 0.49 ele ainda e livre;
    com 0.51 ja esta ocupado. O par existe porque a diferenca entre os dois e
    um `<` contra um `<=` na inflacao da caixa.
  */
  const encostada = peca({ id: "a", x: 0, y: 0, w: 1, h: 4 })
  const contem = (pontos: Array<{ x: number; y: number }>, x: number, y: number) =>
    pontos.some((p) => p.x === x && p.y === y)

  test("margem menor que a distancia deixa a celula livre", () => {
    expect(contem(celulasLivres([encostada], grade, 1, 0.49), 1.5, 0.5)).toBe(true)
  })

  test("margem maior que a distancia ocupa a celula", () => {
    expect(contem(celulasLivres([encostada], grade, 1, 0.51), 1.5, 0.5)).toBe(false)
  })

  test.each([
    ["passo zero", 0, 0.5],
    ["passo negativo", -1, 0.5],
    ["margem negativa", 1, -0.1],
    ["passo NaN", Number.NaN, 0.5],
  ])("rejeita %s", (_nome, passo, margem) => {
    expect(() => celulasLivres([], grade, passo, margem)).toThrow(RangeError)
  })

  /* Na PLACA real: tem de sobrar vao, senao nao ha onde imprimir nada. */
  test("a PLACA real deixa vao para serigrafia", () => {
    expect(celulasLivres().length).toBeGreaterThan(10)
  })
})

describe("celulasDaExtensao", () => {
  /*
    A invariante que a camada inteira depende: nenhuma celula da extensao cai
    dentro da area de pecas. Se cair, nasce um componente discreto por cima de
    uma peca — e por cima, porque a extensao e desenhada no mesmo plano da
    placa fisica, sem o censo do miolo para proteger.
  */
  test("nenhuma celula invade a area das pecas", () => {
    const b = caixa(AREA_DAS_PECAS)
    const dentro = celulasDaExtensao().filter(
      (c) => c.x > b.x1 && c.x < b.x2 && c.y > b.y1 && c.y < b.y2,
    )
    expect(dentro).toEqual([])
  })

  test("toda celula cabe na grade larga", () => {
    const fora = celulasDaExtensao().filter(
      (c) => c.x < 0 || c.x > GRADE_LARGA.largura || c.y < 0 || c.y > GRADE_LARGA.altura,
    )
    expect(fora).toEqual([])
  })

  /*
    Fronteira que custa bytes, nao pixels: cada celula vira SVG no HTML de todo
    visitante. A primeira versao gerava 369 corpos e levava o index.html de
    133 KB para 344 KB. Este teste e o que impede o numero de voltar a subir
    sem alguem decidir isso.
  */
  test("a quantidade de celulas fica dentro do orcamento", () => {
    expect(celulasDaExtensao().length).toBeLessThan(500)
  })

  test("passo maior devolve menos celulas", () => {
    expect(celulasDaExtensao(2).length).toBeLessThan(celulasDaExtensao(1).length)
  })

  test.each([
    ["passo zero", 0, 0.6],
    ["margem negativa", 1.3, -1],
  ])("rejeita %s", (_nome, passo, margem) => {
    expect(() => celulasDaExtensao(passo, margem)).toThrow(RangeError)
  })
})
