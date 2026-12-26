import { describe, expect, test } from "vitest"

import {
  COLUNAS_QUE_CABEM,
  ENTRELINHA,
  FONTE_CQW,
  JANELA,
  LINHAS_QUE_CABEM,
  medir,
} from "@/lib/console-janela"
import { criarSnippets, linhasDeCodigo, type SnippetTerminal } from "@/lib/terminal-snippets"

const SNIPPETS = criarSnippets({
  nome: "Vinicius Rossado",
  cargo: "Senior Software Engineer",
  empresa: "The LEGO Group",
  anos: 9,
})

/** Um snippet sintetico com a forma exata que o caso pede. */
const snippetDe = (linhas: string[]): SnippetTerminal => ({ id: "fsharp", arquivo: "T.fs", linhas })

const comLinhas = (n: number) => snippetDe(Array.from({ length: n }, (_, i) => `l${i}`))
const comColunas = (n: number) => snippetDe(["x".repeat(n)])

describe("linhasDeCodigo", () => {
  test("descarta as brancas e as so-de-espaco", () => {
    expect(linhasDeCodigo(snippetDe(["a", "", "   ", "\t", "b"]))).toEqual(["a", "b"])
  })

  test("snippet sem nenhuma linha devolve lista vazia", () => {
    expect(linhasDeCodigo(snippetDe([]))).toEqual([])
  })
})

describe("a janela do console", () => {
  /* Guarda-corpo das constantes: se alguem mexer na fonte ou na entrelinha sem
     refazer a conta, estes dois numeros deixam de bater com o `style` do
     `pre`, e o resto deste arquivo passaria validando a janela errada. */
  test("o corpo e a entrelinha sao os que o modulo desenha", () => {
    expect(FONTE_CQW).toBe(0.57)
    expect(ENTRELINHA).toBe(1.4)
  })

  test("a janela tem area util positiva nos dois eixos", () => {
    expect(JANELA.larguraCqw).toBeGreaterThan(0)
    expect(JANELA.alturaCqw).toBeGreaterThan(0)
  })

  /*
    A capacidade calculada contra a MEDIDA no navegador.

    Aferida com a peca em 8.0 x 9.6 e corpo 0.57cqw, numa placa de 1322px:
    area de conteudo do `pre` de 295.75px (clientWidth menos os dois paddings)
    por caractere de 4.5365px da 65 colunas inteiras, e 31 linhas pela mesma
    conta no eixo vertical. Os dois batem com a formula. E caracterizacao, nao
    tautologia: as constantes da conta sao estimativas de coisas que so o CSS
    resolve — a altura do cabecalho, a largura do caractere na fonte real —, e
    a medicao e quem diz se a estimativa esta certa.

    Sem este teste, errar a capacidade para MAIS passa despercebido, e e o
    unico lado perigoso: zerar o padding vertical ou trocar `floor` por `ceil`
    aumenta a capacidade, nenhum teste de folga reclama (folga maior nunca
    reprova) e a conta passa a prometer espaco que nao existe.

    Mexeu no footprint ou na tipografia? Meca de novo e troque aqui. Reajustar
    o numero a olho devolve a conta ao chute de onde ela veio.
  */
  test("a capacidade calculada bate com a medida no navegador", () => {
    expect(LINHAS_QUE_CABEM).toBe(31)
    expect(COLUNAS_QUE_CABEM).toBe(65)
  })
})

describe("medir", () => {
  /* Fronteira de ALTURA, nos dois lados: na capacidade EXATA nao rola, uma
     linha acima rola. O par so discrimina porque a capacidade e inteira — e e
     o par igual/acima que distingue `<=` de `<`. */
  test("exatamente a capacidade de linhas nao rola", () => {
    expect(medir(comLinhas(LINHAS_QUE_CABEM)).rolaVertical).toBe(false)
  })

  test("uma linha acima da capacidade rola", () => {
    expect(medir(comLinhas(LINHAS_QUE_CABEM + 1)).rolaVertical).toBe(true)
  })

  /* Fronteira de LARGURA, nos dois lados. */
  test("exatamente a capacidade de colunas nao rola", () => {
    expect(medir(comColunas(COLUNAS_QUE_CABEM)).quebraLinha).toBe(false)
  })

  test("uma coluna acima da capacidade rola", () => {
    expect(medir(comColunas(COLUNAS_QUE_CABEM + 1)).quebraLinha).toBe(true)
  })

  test("linhasVisiveis para no teto da janela", () => {
    expect(medir(comLinhas(LINHAS_QUE_CABEM + 99)).linhasVisiveis).toBe(LINHAS_QUE_CABEM)
  })

  test("arquivo menor que a janela mostra todas as suas linhas", () => {
    expect(medir(comLinhas(5)).linhasVisiveis).toBe(5)
  })

  test("a capacidade e inteira nos dois eixos", () => {
    expect(Number.isInteger(LINHAS_QUE_CABEM)).toBe(true)
    expect(Number.isInteger(COLUNAS_QUE_CABEM)).toBe(true)
  })

  test("conta as linhas CRUAS, nao so as de codigo", () => {
    expect(medir(snippetDe(["a", "", "b"])).linhas).toBe(3)
  })

  test("a maior coluna e a da linha mais longa", () => {
    expect(medir(snippetDe(["ab", "abcd", "a"])).colunas).toBe(4)
  })

  test("snippet vazio nao quebra a conta das colunas", () => {
    expect(medir(snippetDe([])).colunas).toBe(0)
  })
})

describe("os SNIPPETS de verdade na janela da placa", () => {
  test("sao dois, C# e F#", () => {
    expect(SNIPPETS.map((s) => s.id)).toEqual(["csharp", "fsharp"])
  })

  /*
    O F# nao quebra linha, e e a razao de ser do corpo escolhido.

    Rolar nos dois eixos para ler codigo e pior do que rolar num: no vertical a
    linha seguinte esta sempre no mesmo lugar, no horizontal cada linha tem o
    seu proprio ponto de corte e a leitura vira busca. O F# e o arquivo que a
    peca existe para mostrar, entao e ele que define o teto do corpo.

    O C# PODE rolar na horizontal — sete das suas linhas passam de 56
    caracteres —, e isso e aceito de propria vontade: alinhar o corpo pela
    linha de 65 do C# custaria 14% de tamanho em todo o resto.
  */
  test("o fsharp nao quebra linha", () => {
    const m = medir(SNIPPETS.find((s) => s.id === "fsharp")!)
    expect(m.quebraLinha, `maior linha ${m.colunas} ch, cabem ${COLUNAS_QUE_CABEM}`).toBe(false)
  })

  /*
    PISO da margem. Era `>= 2` sobre o F#, com a razao de que folga zero seria
    fragil. A placa deixou de poder pagar essa margem: com a peca no maximo que
    a geometria comporta a janela da 65 colunas, e a linha mais longa do C#
    (`public string Role ...`) tem exatamente 65. Folga ZERO, e nao por
    descuido — foi medida no navegador, com o `pre` em 295.75px de conteudo e o
    caractere em 4.5365px, e o arquivo renderiza sem quebrar nenhuma linha.

    Entao o piso virou o que de fato protege: `>= 0` para TODO snippet. O que
    isto pega nao e um erro de conta, e o dia em que `cargo`, `nome` ou
    `empresa` crescerem um caractere e empurrarem a linha para 66.
  */
  test.each(SNIPPETS.map((s) => [s.id, s] as const))(
    "o %s cabe na largura da janela",
    (_id, snippet) => {
      expect(medir(snippet).folgaDeColunas).toBeGreaterThanOrEqual(0)
    },
  )

  /*
    TETO da margem: a janela e dimensionada PARA o arquivo mais largo. Folga
    grande demais no mais largo significa que algum termo da conta encolheu sem
    ninguem perceber — e subestimar o que a janela gasta e o erro perigoso,
    porque promete espaco que nao existe e nenhum teste de piso reclama.

    Sobre o MINIMO das folgas e nao sobre um arquivo nomeado: quem dimensiona a
    largura e o mais largo, qualquer que ele seja. Fixar o id aqui fazia o teste
    apontar para o F# depois que o C# passou a ser o arquivo apertado.
  */
  test("a largura e dimensionada para o arquivo mais largo, nao folgada", () => {
    const folgas = SNIPPETS.map((s) => medir(s).folgaDeColunas)
    expect(Math.min(...folgas)).toBeLessThanOrEqual(2)
  })

  /*
    A janela mostra um PEDACO, nao uma fresta.

    E o piso que impede a proxima rodada de trocar legibilidade por tamanho sem
    limite: subir o corpo mais um pouco deixa cada linha maior e a janela mais
    curta, e em algum ponto o modulo deixa de parecer um arquivo aberto e passa
    a parecer uma faixa rolando. Quatro quintos do arquivo de uma vez e onde
    essa linha foi posta.
  */
  test.each(SNIPPETS.map((s) => [s.id, s] as const))(
    "o %s mostra ao menos 70%% do que desenha, de uma vez",
    (_id, snippet) => {
      const m = medir(snippet)
      expect(
        m.linhasVisiveis / m.desenhadas,
        `${m.linhasVisiveis} visiveis de ${m.desenhadas} desenhadas ` +
          `(${m.linhas} linhas no arquivo, ${m.desenhadas - m.linhas} quebradas)`,
      ).toBeGreaterThanOrEqual(0.7)
    },
  )

  /*
     Nenhum dos dois quebra mais. O C# quebrava sete linhas em 56 colunas e
     desenhava 42 para 35 de arquivo; com 65 colunas desenha as 35.

     A assercao continua sendo contra `desenhadas` e nao so contra
     `quebraLinha`, e a distincao nao e cosmetica: as duas medem a mesma coisa
     hoje, e e `desenhadas` que alimenta a conta de quanto do arquivo aparece.
     Se uma linha voltar a quebrar, esta e a que diz em quanto isso custou.
  */
  test.each(SNIPPETS.map((s) => [s.id, s] as const))(
    "o %s desenha uma linha por linha do arquivo",
    (_id, snippet) => {
      const m = medir(snippet)
      expect(m.quebraLinha).toBe(false)
      expect(m.desenhadas).toBe(m.linhas)
    },
  )
})
