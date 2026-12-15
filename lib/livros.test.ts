import { describe, expect, test } from "vitest"

import { livrosDoPortfolio, orfaos, type NaEstante } from "./livros"

const doApple = [
  { id: "roadside-picnic", titulo: "Roadside Picnic", autor: "Strugatsky", progresso: 0.57 },
  { id: "sisifo", titulo: "The Myth of Sisyphus", autor: "Camus", progresso: 0.95 },
  { id: "arquivo-feio", titulo: "enablingmicroservice", autor: "Sarah Wells", progresso: 0.12 },
]

describe("livrosDoPortfolio", () => {
  /*
    Particoes por origem da entrada: a que vem do Apple Books, a que e so do
    autor, e a que mistura as duas (id do app com titulo corrigido a mao). As
    tres existem na estante real, e cada uma passa por um ramo diferente.
  */
  test("entrada com id herda titulo e autor do export", () => {
    expect(livrosDoPortfolio([{ id: "roadside-picnic", estado: "lendo" }], doApple)).toEqual([
      {
        id: "roadside-picnic",
        titulo: "Roadside Picnic",
        autor: "Strugatsky",
        estado: "lendo",
        progresso: 0.57,
      },
    ])
  })

  test("entrada sem id vale por si", () => {
    const [livro] = livrosDoPortfolio(
      [{ titulo: "Clean Architecture", autor: "Robert C. Martin", estado: "lido" }],
      doApple,
    )
    expect(livro).toEqual({
      id: "clean-architecture",
      titulo: "Clean Architecture",
      autor: "Robert C. Martin",
      estado: "lido",
      progresso: undefined,
    })
  })

  /* O caso que motivou o campo: tres dos dez livros vieram com nome de
     arquivo no lugar do titulo. */
  test("titulo escrito a mao vence o do export", () => {
    const [livro] = livrosDoPortfolio(
      [{ id: "arquivo-feio", titulo: "Enabling Microservice Success", estado: "lido" }],
      doApple,
    )
    expect(livro.titulo).toBe("Enabling Microservice Success")
    expect(livro.progresso).toBe(0.12)
  })

  /*
    A regra que a secao inteira existe para proteger: "lido" e marcado a mao, e
    nenhuma porcentagem o decide. Sisifo esta em 95% e continua "lendo" ate
    alguem dizer o contrario.
  */
  test("progresso alto nao vira lido sozinho", () => {
    const [livro] = livrosDoPortfolio([{ id: "sisifo", estado: "lendo" }], doApple)
    expect(livro.estado).toBe("lendo")
  })

  test("um livro so aparece se estiver na estante", () => {
    expect(livrosDoPortfolio([], doApple)).toEqual([])
  })

  /* Lidos primeiro; dentro do grupo, o mais avancado antes. */
  test("ordena por estado e depois por progresso", () => {
    const estante: NaEstante[] = [
      { id: "arquivo-feio", estado: "lendo" },
      { id: "sisifo", estado: "lido" },
      { id: "roadside-picnic", estado: "lendo" },
    ]
    expect(livrosDoPortfolio(estante, doApple).map((l) => l.id)).toEqual([
      "sisifo",
      "roadside-picnic",
      "arquivo-feio",
    ])
  })

  /*
    Particao invalida: id que nao existe mais no export. Acontece de verdade —
    basta remover o livro do app. A entrada e descartada em vez de virar um
    livro sem titulo, e `orfaos` e quem denuncia.
  */
  test("entrada com id inexistente e descartada", () => {
    expect(livrosDoPortfolio([{ id: "nunca-existiu", estado: "lido" }], doApple)).toEqual([])
  })

  test("entrada sem id e sem titulo e descartada", () => {
    expect(livrosDoPortfolio([{ estado: "lido" }], doApple)).toEqual([])
  })
})

describe("orfaos", () => {
  test("acusa o id que sumiu do export", () => {
    expect(orfaos([{ id: "nunca-existiu", estado: "lido" }], doApple)).toEqual(["nunca-existiu"])
  })

  test("entrada sem id nunca e orfa", () => {
    expect(orfaos([{ titulo: "Em papel", estado: "lido" }], doApple)).toEqual([])
  })

  /*
    Sobre a ESTANTE real: livro que sumiu do app desapareceria do site em
    silencio, porque uma estante menor nao chama atencao. Este teste e o que
    chama.
  */
  test("a estante real nao tem entrada orfa", () => {
    expect(orfaos()).toEqual([])
  })
})
