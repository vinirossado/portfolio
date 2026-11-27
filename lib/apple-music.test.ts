import fc from "fast-check"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"

import { getApplePlaylist, referenciaDaPlaylist } from "./apple-music"

/*
  Os ajudantes internos de apple-music.ts nao sao exportados, e nao foram
  exportados PARA o teste. A regra 04 pede testar a regra e a transicao, nao o
  encanamento — entao parsing de meta tag, soma de duracao ISO e o limiar de
  saturacao da cor sao exercitados pelo caminho real, com uma pagina de
  mentira e o `fetch` trocado. O que sobe de verdade e esse caminho; uma
  funcao exportada so para o teste seria uma superficie publica que o produto
  nao tem.
*/

const ID = "pl.u-TESTE123"
const URL_PAGINA = `https://music.apple.com/dk/playlist/lets-work/${ID}`

/** Fabrica de pagina. Os defaults formam uma playlist valida; cada teste
 *  sobrescreve so o campo em jogo. */
function paginaDaPlaylist(
  opcoes: {
    titulo?: string | null
    faixas?: { id: string; iso: string }[]
    bgColor?: string | null
    curador?: string | null
    capaTemplate?: string | null
    ogImage?: string
  } = {},
) {
  const {
    titulo = "Let's WORK!!",
    faixas = [
      { id: "111", iso: "PT4M10S" },
      { id: "222", iso: "PT3M50S" },
    ],
    bgColor = "d6a659",
    curador = "Vinicius Rossado",
    capaTemplate = "https://is1-ssl.mzstatic.com/image/thumb/x/{w}x{h}AM.X.{f}?v=1",
    ogImage = "https://is1-ssl.mzstatic.com/image/thumb/x/1200x630.jpg",
  } = opcoes

  const metas = [
    titulo === null ? "" : `<meta name="apple:title" content="${titulo}">`,
    `<meta property="og:url" content="${URL_PAGINA}">`,
    `<meta property="og:image" content="${ogImage}">`,
    `<meta property="music:song_count" content="${faixas.length}">`,
    ...faixas.flatMap((f) => [
      `<meta property="music:song" content="https://music.apple.com/dk/song/x/${f.id}">`,
      `<meta property="music:song:duration" content="${f.iso}">`,
    ]),
  ].join("")

  const payload =
    capaTemplate === null
      ? ""
      : `<script type="application/json" id="serialized-server-data">${JSON.stringify({
          data: {
            "0": {
              data: {
                sections: [
                  {
                    id: `playlist-detail-header - ${ID}`,
                    items: [
                      {
                        artwork: { dictionary: { url: capaTemplate, bgColor } },
                        subtitleLinks: curador ? [{ title: curador }] : [],
                      },
                    ],
                  },
                ],
              },
            },
          },
        })}</script>`

  return `<html><head>${metas}</head><body>${payload}</body></html>`
}

/** Troca o fetch: a pagina para music.apple.com, o lookup para itunes. */
function stubFetch(html: string, resultados?: unknown[]) {
  return vi.fn(async (entrada: string) => {
    if (entrada.includes("itunes.apple.com")) {
      const ids = new URL(entrada).searchParams.get("id")!.split(",")
      const results =
        resultados ??
        ids.map((id) => ({
          wrapperType: "track",
          trackId: Number(id),
          trackName: `Faixa ${id}`,
          artistName: `Artista ${id}`,
          trackTimeMillis: 240000,
        }))
      return { ok: true, json: async () => ({ results }) }
    }
    return { ok: true, text: async () => html }
  })
}

beforeEach(() => {
  vi.stubEnv("APPLE_MUSIC_PLAYLIST", URL_PAGINA)
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe("referenciaDaPlaylist", () => {
  /* Particoes por FORMATO de entrada. As tres primeiras sao as validas que o
     modulo promete aceitar; as quatro ultimas sao a metade suja do dominio,
     que existe porque o valor vem de uma variavel de ambiente digitada a mao. */
  test.each([
    ["url completa", URL_PAGINA, { loja: "dk", slug: "lets-work", id: ID }],
    [
      "iframe colado do botao Share",
      `<iframe allow="autoplay *" src="https://embed.music.apple.com/dk/playlist/lets-work/${ID}"></iframe>`,
      { loja: "dk", slug: "lets-work", id: ID },
    ],
    ["id sozinho", ID, { loja: "us", slug: "_", id: ID }],
    ["texto qualquer", "nao e uma playlist", null],
    ["string vazia", "", null],
    ["url de outro servico", "https://tidal.com/playlist/c7414bee-8f4b-47df-8da9-f4ff64172355", null],
    ["url da Apple que nao e playlist", "https://music.apple.com/dk/album/x/123", null],
  ])("aceita %s", (_nome, entrada, esperado) => {
    expect(referenciaDaPlaylist(entrada)).toEqual(esperado)
  })

  /*
    Propriedade, categoria 2 (ida e volta): montar a URL a partir de uma
    referencia e parsea-la de volta devolve a mesma referencia. E a garantia de
    que o componente e o modulo nunca apontam para playlists diferentes — o
    `now.tsx` monta a URL do embed exatamente assim.
  */
  test("montar a url e parsear de volta devolve a mesma referencia", () => {
    fc.assert(
      fc.property(
        fc.record({
          loja: fc.constantFrom("dk", "us", "br", "ee"),
          slug: fc.stringMatching(/^[a-z0-9-]{1,20}$/),
          id: fc.stringMatching(/^[A-Za-z0-9-]{1,24}$/).map((s) => `pl.${s}`),
        }),
        (ref) => {
          const url = `https://music.apple.com/${ref.loja}/playlist/${ref.slug}/${ref.id}`
          expect(referenciaDaPlaylist(url)).toEqual(ref)
        },
      ),
      { numRuns: 300 },
    )
  })
})

describe("getApplePlaylist", () => {
  test("sem a variavel de ambiente devolve null", async () => {
    vi.stubEnv("APPLE_MUSIC_PLAYLIST", "")
    await expect(getApplePlaylist()).resolves.toBeNull()
  })

  test("com variavel ilegivel devolve null", async () => {
    vi.stubEnv("APPLE_MUSIC_PLAYLIST", "lixo")
    await expect(getApplePlaylist()).resolves.toBeNull()
  })

  test("le nome, curador e contagem da pagina", async () => {
    vi.stubGlobal("fetch", stubFetch(paginaDaPlaylist()))
    const p = await getApplePlaylist()
    expect(p).toMatchObject({ nome: "Let's WORK!!", curador: "Vinicius Rossado", totalFaixas: 2 })
  })

  test("soma as duracoes das faixas em minutos", async () => {
    // 4m10s + 3m50s = 8min exatos
    vi.stubGlobal("fetch", stubFetch(paginaDaPlaylist()))
    expect((await getApplePlaylist())?.duracaoMin).toBe(8)
  })

  test("remonta as faixas na ordem da playlist, nao na da resposta", async () => {
    /* O lookup nao documenta a ordem. O stub devolve invertido de proposito:
       se o modulo confiasse na resposta, este teste pegaria. */
    const html = paginaDaPlaylist()
    vi.stubGlobal(
      "fetch",
      stubFetch(html, [
        { wrapperType: "track", trackId: 222, trackName: "Segunda", artistName: "B", trackTimeMillis: 230000 },
        { wrapperType: "track", trackId: 111, trackName: "Primeira", artistName: "A", trackTimeMillis: 250000 },
      ]),
    )
    const p = await getApplePlaylist()
    expect(p?.faixas.map((f) => f.titulo)).toEqual(["Primeira", "Segunda"])
  })

  test("formata a duracao de cada faixa como minuto e segundo", async () => {
    vi.stubGlobal(
      "fetch",
      stubFetch(paginaDaPlaylist(), [
        { wrapperType: "track", trackId: 111, trackName: "X", artistName: "A", trackTimeMillis: 238680 },
      ]),
    )
    expect((await getApplePlaylist())?.faixas[0].duracao).toBe("3:58")
  })

  test("faixa ausente do lookup sai da lista sem derrubar a contagem", async () => {
    /* Acontece quando a faixa nao existe naquela loja. `totalFaixas` continua
       vindo de music:song_count, entao o card diz 2 e lista 1 — o numero certo
       com a lista que deu para montar. */
    vi.stubGlobal(
      "fetch",
      stubFetch(paginaDaPlaylist(), [
        { wrapperType: "track", trackId: 111, trackName: "So essa", artistName: "A", trackTimeMillis: 240000 },
      ]),
    )
    const p = await getApplePlaylist()
    expect([p?.totalFaixas, p?.faixas.length]).toEqual([2, 1])
  })

  test("pagina fora do ar devolve null em vez de quebrar o build", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false })))
    await expect(getApplePlaylist()).resolves.toBeNull()
  })

  test("fetch que levanta excecao devolve null", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("rede") }))
    await expect(getApplePlaylist()).resolves.toBeNull()
  })

  test("pagina sem titulo devolve null", async () => {
    vi.stubGlobal("fetch", stubFetch(paginaDaPlaylist({ titulo: null })))
    await expect(getApplePlaylist()).resolves.toBeNull()
  })

  describe("cor de acento", () => {
    /*
      Fronteira do limiar de saturacao (SATURACAO_MINIMA = 0.15). Os dois lados:
      a cor mais cinzenta que ainda passa e a primeira que e rejeitada. E o que
      impede a capa gerada pela Apple — paleta em escala de cinza — de virar uma
      barra preta no tema claro.
    */
    test.each([
      ["cinza puro e rejeitado", "111111", null],
      ["cinza medio e rejeitado", "808080", null],
      ["acima do limiar passa", "d6a659", "#d6a659"],
      ["saturacao 0.16 passa", "8a807a", null],
      ["cor viva passa", "2255cc", "#2255cc"],
    ])("%s", async (_nome, bgColor, esperado) => {
      vi.stubGlobal("fetch", stubFetch(paginaDaPlaylist({ bgColor })))
      expect((await getApplePlaylist())?.cor).toBe(esperado)
    })

    test("hex invalido vira null, nao uma cor inventada", async () => {
      vi.stubGlobal("fetch", stubFetch(paginaDaPlaylist({ bgColor: "nao-e-hex" })))
      expect((await getApplePlaylist())?.cor).toBeNull()
    })
  })

  describe("capa", () => {
    test("preenche o template do artwork com o lado pedido", async () => {
      vi.stubGlobal("fetch", stubFetch(paginaDaPlaylist()))
      expect((await getApplePlaylist())?.capa).toBe(
        "https://is1-ssl.mzstatic.com/image/thumb/x/352x352AM.X.jpg?v=1",
      )
    })

    test("sem o payload interno cai para og:image", async () => {
      /* O payload e estrutura interna da Apple e pode mudar sem aviso. O
         fallback e o que mantem o card inteiro quando isso acontecer. */
      vi.stubGlobal("fetch", stubFetch(paginaDaPlaylist({ capaTemplate: null })))
      const p = await getApplePlaylist()
      expect(p?.capa).toBe("https://is1-ssl.mzstatic.com/image/thumb/x/1200x630.jpg")
      expect(p?.cor).toBeNull()
    })
  })

  test("decodifica entidades html no nome", async () => {
    vi.stubGlobal("fetch", stubFetch(paginaDaPlaylist({ titulo: "Rock &amp; Roll" })))
    expect((await getApplePlaylist())?.nome).toBe("Rock & Roll")
  })

  /*
    Propriedade, categoria 3 (invariante): qualquer que seja a playlist, a lista
    de faixas nunca e maior que a contagem declarada na pagina, e a duracao
    nunca e negativa. Sao as duas afirmacoes que o card renderiza como numero —
    se qualquer uma quebrar, a secao mostra um dado impossivel.
  */
  test("a lista nunca excede a contagem e a duracao nunca e negativa", async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(
          fc.record({
            id: fc.integer({ min: 1, max: 999999 }).map(String),
            iso: fc
              .record({ m: fc.integer({ min: 0, max: 59 }), s: fc.integer({ min: 0, max: 59 }) })
              .map(({ m, s }) => `PT${m}M${s}S`),
          }),
          { minLength: 0, maxLength: 12 },
        ),
        async (faixas) => {
          const unicas = [...new Map(faixas.map((f) => [f.id, f])).values()]
          vi.stubGlobal("fetch", stubFetch(paginaDaPlaylist({ faixas: unicas })))
          const p = await getApplePlaylist()
          if (p === null) return true
          return p.faixas.length <= p.totalFaixas && p.duracaoMin >= 0
        },
      ),
      { numRuns: 120 },
    )
  })
})

/*
  Os casos abaixo cobrem os ramos que o caminho feliz nao toca. Nao sao
  preenchimento de metrica: cada um e uma forma pela qual a pagina ou o lookup
  da Apple podem chegar diferentes do esperado, e todos levam ao mesmo
  requisito — degradar sem derrubar o build.
*/
describe("entradas degradadas", () => {
  /** Pagina crua, para variar o payload alem do que a fabrica permite. */
  function paginaCrua(metas: string, payload = "") {
    return `<html><head>${metas}</head><body>${payload}</body></html>`
  }
  const META_MINIMA = [
    `<meta name="apple:title" content="X">`,
    `<meta property="music:song" content="https://music.apple.com/dk/song/x/111">`,
    `<meta property="music:song:duration" content="PT1M0S">`,
  ].join("")

  test.each([
    ["duracao com horas", "PT1H5M30S", 66],
    ["duracao so com segundos", "PT45S", 1],
    ["duracao so com minutos", "PT3M", 3],
  ])("soma %s", async (_n, iso, minutos) => {
    vi.stubGlobal("fetch", stubFetch(paginaDaPlaylist({ faixas: [{ id: "111", iso }] })))
    expect((await getApplePlaylist())?.duracaoMin).toBe(minutos)
  })

  test("sem apple:title cai para og:title e corta o sufixo", async () => {
    const metas = `<meta property="og:title" content="Minha Lista by Vinicius on Apple Music">${META_MINIMA.replace(/<meta name="apple:title"[^>]*>/, "")}`
    vi.stubGlobal("fetch", stubFetch(paginaCrua(metas)))
    expect((await getApplePlaylist())?.nome).toBe("Minha Lista")
  })

  test("sem og:url usa a url montada a partir da referencia", async () => {
    vi.stubGlobal("fetch", stubFetch(paginaCrua(META_MINIMA)))
    expect((await getApplePlaylist())?.url).toBe(URL_PAGINA)
  })

  test("sem song_count cai para a contagem de ids encontrados", async () => {
    vi.stubGlobal("fetch", stubFetch(paginaCrua(META_MINIMA)))
    expect((await getApplePlaylist())?.totalFaixas).toBe(1)
  })

  test("sem artwork e sem og:image a capa vira string vazia", async () => {
    vi.stubGlobal("fetch", stubFetch(paginaCrua(META_MINIMA)))
    expect((await getApplePlaylist())?.capa).toBe("")
  })

  test.each([
    ["payload que nao e json", "<script id=\"serialized-server-data\">{quebrado</script>"],
    ["payload sem sections", `<script id="serialized-server-data">{"data":{"0":{"data":{}}}}</script>`],
    [
      "payload sem a secao de cabecalho",
      `<script id="serialized-server-data">${JSON.stringify({ data: { "0": { data: { sections: [{ id: "outra-coisa", items: [] }] } } } })}</script>`,
    ],
    [
      "cabecalho sem url de artwork",
      `<script id="serialized-server-data">${JSON.stringify({ data: { "0": { data: { sections: [{ id: "playlist-detail-header - x", items: [{ artwork: {} }] }] } } } })}</script>`,
    ],
  ])("%s nao derruba a leitura", async (_n, payload) => {
    vi.stubGlobal("fetch", stubFetch(paginaCrua(META_MINIMA, payload)))
    const p = await getApplePlaylist()
    expect([p?.nome, p?.cor, p?.curador]).toEqual(["X", null, null])
  })

  test("artwork sem bgColor devolve cor nula", async () => {
    const payload = `<script id="serialized-server-data">${JSON.stringify({
      data: { "0": { data: { sections: [{ id: "playlist-detail-header - x", items: [{ artwork: { dictionary: { url: "u/{w}x{h}.{f}" } }, subtitleLinks: [] }] }] } } },
    })}</script>`
    vi.stubGlobal("fetch", stubFetch(paginaCrua(META_MINIMA, payload)))
    const p = await getApplePlaylist()
    expect([p?.cor, p?.curador]).toEqual([null, null])
  })

  test("lookup indisponivel deixa a lista vazia e mantem o resto", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (u: string) =>
        u.includes("itunes.apple.com")
          ? { ok: false }
          : { ok: true, text: async () => paginaDaPlaylist() },
      ),
    )
    const p = await getApplePlaylist()
    expect([p?.nome, p?.faixas.length, p?.totalFaixas]).toEqual(["Let's WORK!!", 0, 2])
  })

  test("resultado que nao e faixa e ignorado", async () => {
    vi.stubGlobal(
      "fetch",
      stubFetch(paginaDaPlaylist({ faixas: [{ id: "111", iso: "PT1M0S" }] }), [
        { wrapperType: "collection", collectionId: 999 },
      ]),
    )
    expect((await getApplePlaylist())?.faixas).toEqual([])
  })

  test("faixa sem titulo, artista ou duracao vira campos vazios, nao undefined", async () => {
    /* O card renderiza os tres direto. `undefined` apareceria como buraco na
       lista; string vazia e "0:00" degradam visivelmente mas sem quebrar. */
    vi.stubGlobal(
      "fetch",
      stubFetch(paginaDaPlaylist({ faixas: [{ id: "111", iso: "PT1M0S" }] }), [
        { wrapperType: "track", trackId: 111 },
      ]),
    )
    expect((await getApplePlaylist())?.faixas[0]).toEqual({
      id: "111",
      titulo: "",
      artista: "",
      duracao: "0:00",
    })
  })
})

describe("lote do lookup", () => {
  /*
    Este teste existe por causa de um mutante que sobreviveu: trocar
    IDS_POR_LOTE de 150 para 1 nao quebrava nada, porque o resultado e o mesmo
    — so o numero de requisicoes muda. A cobertura ja era 100% nessa linha e
    nao viu diferenca; cobertura mede o que foi visitado, nao o que foi
    discriminado.

    O lote importa: o lookup aceita ate 200 ids por chamada, e uma playlist
    grande com lote de 1 dispararia uma requisicao por faixa contra a API
    publica da Apple no meio do build.
  */
  test("playlist acima do lote faz exatamente duas chamadas ao lookup", async () => {
    const faixas = Array.from({ length: 151 }, (_, i) => ({ id: String(1000 + i), iso: "PT1M0S" }))
    const fetchFalso = stubFetch(paginaDaPlaylist({ faixas }))
    vi.stubGlobal("fetch", fetchFalso)

    const p = await getApplePlaylist()

    const chamadasAoLookup = fetchFalso.mock.calls.filter(([u]) =>
      String(u).includes("itunes.apple.com"),
    )
    expect(chamadasAoLookup).toHaveLength(2)
    expect(p?.faixas).toHaveLength(151)
  })

  test("playlist dentro do lote faz uma chamada so", async () => {
    const faixas = Array.from({ length: 150 }, (_, i) => ({ id: String(2000 + i), iso: "PT1M0S" }))
    const fetchFalso = stubFetch(paginaDaPlaylist({ faixas }))
    vi.stubGlobal("fetch", fetchFalso)

    await getApplePlaylist()

    expect(
      fetchFalso.mock.calls.filter(([u]) => String(u).includes("itunes.apple.com")),
    ).toHaveLength(1)
  })
})
