import { describe, expect, test } from "vitest"

import { LINGUAGENS_GITHUB, skills } from "./skills"

/*
  Este arquivo e quase todo tabela de dados, e tabela nao se testa. O que se
  testa sao as duas afirmacoes que o resto do site depende e que nenhum tipo
  garante: que LINGUAGENS_GITHUB continue DERIVADA das skills, e que `fim` so
  apareca junto de uma duracao congelada.

  A primeira existe porque ja falhou: havia uma lista literal em lib/github.ts
  e um mapa separado em components/skills.tsx, as duas precisavam concordar, e
  o F# estava fora das duas — entao a skill de F# nunca achava o repositorio
  BookingDotStudy, que existe.
*/

describe("LINGUAGENS_GITHUB", () => {
  test("contem exatamente as linguagens declaradas nas skills", () => {
    const declaradas = new Set(skills.map((s) => s.github).filter(Boolean))
    expect(new Set(LINGUAGENS_GITHUB)).toEqual(declaradas)
  })

  test("nao repete linguagem", () => {
    expect(LINGUAGENS_GITHUB.length).toBe(new Set(LINGUAGENS_GITHUB).size)
  })

  test("nao e uma lista vazia", () => {
    /* Vazia, lib/github.ts nao traria repositorio nenhum e a secao de skills
       ficaria sem repos em silencio — o modo de falha original, de novo. */
    expect(LINGUAGENS_GITHUB.length).toBeGreaterThan(0)
  })

  test("o F# esta na lista", () => {
    /* O caso que originou tudo isto. Nomeado, e nao coberto pela propriedade
       acima, porque a propriedade continuaria verde se alguem removesse o
       campo da skill de F#. */
    expect(LINGUAGENS_GITHUB).toContain("F#")
  })
})

describe("skills", () => {
  test("toda skill tem duracao nao negativa", () => {
    const negativas = skills.filter((s) => !(s.year >= 0)).map((s) => s.nameKey)
    expect(negativas).toEqual([])
  })

  test("skill encerrada tem o ano de fim depois do inicio da carreira", () => {
    const erradas = skills.filter((s) => s.fim !== undefined && s.fim < 2017).map((s) => s.nameKey)
    expect(erradas).toEqual([])
  })

  test("a duracao de uma skill encerrada cabe entre o inicio da carreira e o fim", () => {
    /* Angular e 6 anos terminando em 2023: 2017-2023 fecha. Uma duracao maior
       que (fim - 2017) significaria que a skill comecou antes da carreira. */
    const impossiveis = skills
      .filter((s) => s.fim !== undefined && s.year > s.fim - 2017)
      .map((s) => `${s.nameKey}: ${s.year}a ate ${s.fim}`)
    expect(impossiveis).toEqual([])
  })

  test("nenhuma chave de nome se repete", () => {
    const nomes = skills.map((s) => s.nameKey)
    expect(nomes.length).toBe(new Set(nomes).size)
  })
})
