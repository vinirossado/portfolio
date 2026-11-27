/**
 * Playlist publica do Apple Music, lida em BUILD TIME.
 *
 * Por que isto nao pede credencial nenhuma — e por que o Tidal pedia tres:
 *
 * O Tidal exigia `client_credentials` (TIDAL_CLIENT_ID + TIDAL_CLIENT_SECRET)
 * so para ler uma playlist publica. A API oficial da Apple e pior nesse
 * aspecto: pede um developer token JWT assinado com uma chave `.p8` que so
 * existe com Apple Developer Program pago. Nenhum dos dois caminhos vale para
 * mostrar uma playlist que ja e publica.
 *
 * Entao a leitura se apoia em duas fontes que nao autenticam nada:
 *
 *   1. As meta tags Open Graph da propria pagina da playlist. Sao o vocabulario
 *      `music:` do OG — `music:song` (uma por faixa, com o id no fim da URL),
 *      `music:song:duration` e `music:song_count` — mais `apple:title` e
 *      `og:image`. E a parte estavel: e marcacao publica feita para ser lida.
 *   2. itunes.apple.com/lookup, que e publica e documentada, para transformar
 *      os ids em titulo e artista.
 *
 * O payload interno do React na pagina (`serialized-server-data`) e usado para
 * UMA coisa so: o template da capa quadrada e a paleta de cor. Isso e estrutura
 * interna da Apple e pode mudar sem aviso, por isso nao sustenta nada
 * essencial — se o formato mudar, a capa cai para `og:image` e a cor para null.
 *
 * Sem APPLE_MUSIC_PLAYLIST a funcao devolve null e a secao nao aparece — nunca
 * um bloco vazio nem dado inventado. Mesmo contrato que havia no Tidal.
 */

const LOOKUP = "https://itunes.apple.com/lookup"

/* A Apple aceita ate 200 ids por chamada de lookup; 150 deixa margem e mantem
   a URL curta. Playlist maior que isso vira mais de uma chamada. */
const IDS_POR_LOTE = 150

/* A pagina serve markup diferente para cliente sem UA de navegador: sem isto o
   `fetch` do Node recebe uma versao sem as meta tags `music:`. */
const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"

/* O card desenha a capa em 160px (176px em >=sm). 352 cobre os dois em telas
   @2x sem baixar mais pixel do que cabe. */
const LADO_DA_CAPA = 352

export interface AppleFaixa {
  id: string
  titulo: string
  artista: string
  /** "3:58" */
  duracao: string
}

export interface ApplePlaylist {
  /* `loja`, `slug` e `id` vivem aqui separados porque o player embutido monta
     a URL do embed a partir dos tres. Guardar a URL do embed pronta a parte
     deixaria o card e o player livres para divergir — o card descrevendo uma
     playlist e o player tocando outra. */
  id: string
  loja: string
  slug: string
  nome: string
  /** Quem montou a playlist, quando a pagina diz. */
  curador: string | null
  url: string
  capa: string
  /** Cor dominante da capa. Null quando nao houver uma que sirva de acento. */
  cor: string | null
  totalFaixas: number
  duracaoMin: number
  faixas: AppleFaixa[]
}

interface Referencia {
  loja: string
  slug: string
  id: string
}

/**
 * Aceita a URL da playlist, o id sozinho, ou o `<iframe>` que a Apple manda
 * copiar no botao Share — o terceiro caso porque e literalmente o que se tem
 * em maos ao pegar o link no site deles.
 */
export function referenciaDaPlaylist(bruto: string): Referencia | null {
  const url = bruto.match(/https?:\/\/(?:embed\.)?music\.apple\.com\/[^\s"'<>]+/)?.[0] ?? bruto
  const m = url.match(/music\.apple\.com\/([a-z]{2})\/playlist\/([^/?#]+)\/(pl\.[A-Za-z0-9-]+)/)
  if (m) return { loja: m[1], slug: m[2], id: m[3] }

  /* Id sozinho: a loja cai para "us" e o slug para "_", que a Apple redireciona
     para o slug canonico (verificado: 200 depois de um redirect). */
  const soId = bruto.trim().match(/^pl\.[A-Za-z0-9-]+$/)?.[0]
  return soId ? { loja: "us", slug: "_", id: soId } : null
}

function semEntidades(texto: string) {
  return texto
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
}

/** Todos os `content` das meta tags com aquele property/name, em ordem. */
function metas(html: string, chave: string): string[] {
  const escapada = chave.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  const padroes = [
    // ordem comum: property primeiro
    new RegExp(`<meta[^>]*?(?:property|name)="${escapada}"[^>]*?content="([^"]*)"`, "g"),
    // e a inversa, porque a ordem dos atributos nao e garantida
    new RegExp(`<meta[^>]*?content="([^"]*)"[^>]*?(?:property|name)="${escapada}"`, "g"),
  ]
  for (const re of padroes) {
    const achados = [...html.matchAll(re)].map((m) => semEntidades(m[1]))
    if (achados.length) return achados
  }
  return []
}

/** "PT4M10S" -> 250 segundos. */
function segundosDe(iso: string) {
  const h = +(iso.match(/(\d+)H/)?.[1] ?? 0)
  const m = +(iso.match(/(\d+)M/)?.[1] ?? 0)
  const s = +(iso.match(/(\d+)S/)?.[1] ?? 0)
  return h * 3600 + m * 60 + s
}

/**
 * 238680 ms -> "3:58".
 *
 * TRUNCA, nao arredonda, e isso foi medido e nao escolhido: a propria pagina
 * da Apple publica a duracao inteira em `music:song:duration`, e nas 14 faixas
 * desta playlist em que truncar e arredondar divergem, o valor da Apple e o
 * truncamento nas 14. Arredondando, o card mostrava um segundo a mais que o
 * Apple Music em cerca de um terco das faixas.
 */
function tempoDe(ms: number) {
  const total = Math.floor(ms / 1000)
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`
}

/**
 * A Apple gera uma capa a partir do titulo quando a playlist nao tem arte
 * propria, e a paleta dela vem em escala de cinza (bgColor "111111" no caso
 * desta). Pintar a tira de acento com isso da uma barra preta no tema claro e
 * nada visivel no escuro — pior que nao ter tira. Entao a cor so passa se tiver
 * saturacao; abaixo do limiar devolve null e o componente usa o acento do site.
 */
const SATURACAO_MINIMA = 0.15

function corDeAcento(hex: unknown): string | null {
  if (typeof hex !== "string") return null
  const m = hex.match(/^#?([0-9a-f]{6})$/i)
  if (!m) return null
  const n = parseInt(m[1], 16)
  const r = (n >> 16) / 255
  const g = ((n >> 8) & 0xff) / 255
  const b = (n & 0xff) / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  const s = max === min ? 0 : (max - min) / (1 - Math.abs(2 * l - 1))
  return s >= SATURACAO_MINIMA ? `#${m[1]}` : null
}

/** O template da Apple e `.../{w}x{h}AM.FORMATO.{f}?...`. */
function capaDoTemplate(template: string, lado: number) {
  return template
    .replace("{w}", String(lado))
    .replace("{h}", String(lado))
    .replace("{f}", "jpg")
}

interface ArteInterna {
  capa: string | null
  cor: string | null
  curador: string | null
}

/**
 * Melhor esforco sobre o payload interno do React. Tudo aqui e opcional por
 * definicao: qualquer mudanca de formato do lado da Apple cai nos fallbacks.
 */
function arteDoPayload(html: string): ArteInterna {
  const vazio: ArteInterna = { capa: null, cor: null, curador: null }
  try {
    const bruto = html.match(
      /<script[^>]*id="serialized-server-data"[^>]*>([\s\S]*?)<\/script>/,
    )?.[1]
    if (!bruto) return vazio

    const secoes = JSON.parse(bruto)?.data?.["0"]?.data?.sections
    if (!Array.isArray(secoes)) return vazio

    const cabecalho = secoes.find((s: { id?: string }) =>
      s?.id?.startsWith("playlist-detail-header"),
    )?.items?.[0]
    const arte = cabecalho?.artwork?.dictionary
    if (!arte?.url) return vazio

    return {
      capa: capaDoTemplate(arte.url, LADO_DA_CAPA),
      cor: corDeAcento(arte.bgColor),
      curador: cabecalho?.subtitleLinks?.[0]?.title ?? null,
    }
  } catch {
    return vazio
  }
}

/** Os ids de faixa, na ordem da playlist, tirados das meta tags `music:song`. */
function idsDasFaixas(html: string): string[] {
  return metas(html, "music:song")
    .map((url) => url.match(/\/(\d+)(?:[?#]|$)/)?.[1])
    .filter((id): id is string => Boolean(id))
}

/**
 * Titulo e artista de cada id, via lookup publico. A resposta volta na ordem
 * pedida na pratica, mas a ordem nao e documentada — por isso o resultado e
 * remontado a partir da lista de ids, e nao da ordem da resposta.
 *
 * Faixa que o lookup nao devolver (indisponivel naquela loja) sai da lista.
 * `totalFaixas` continua vindo de `music:song_count`, entao o card pode dizer
 * 59 e listar 58: e o numero certo com a lista que deu para montar.
 */
async function faixasDosIds(ids: string[], loja: string): Promise<AppleFaixa[]> {
  const porId = new Map<string, AppleFaixa>()

  for (let i = 0; i < ids.length; i += IDS_POR_LOTE) {
    const lote = ids.slice(i, i + IDS_POR_LOTE)
    const res = await fetch(
      `${LOOKUP}?id=${lote.join(",")}&entity=song&country=${loja}`,
      { headers: { "User-Agent": UA } },
    )
    if (!res.ok) continue

    for (const r of (await res.json())?.results ?? []) {
      if (r?.wrapperType !== "track" && !r?.trackId) continue
      porId.set(String(r.trackId), {
        id: String(r.trackId),
        titulo: r.trackName ?? "",
        artista: r.artistName ?? "",
        duracao: tempoDe(r.trackTimeMillis ?? 0),
      })
    }
  }

  return ids.map((id) => porId.get(id)).filter((f): f is AppleFaixa => Boolean(f))
}

export async function getApplePlaylist(): Promise<ApplePlaylist | null> {
  const bruto = process.env.APPLE_MUSIC_PLAYLIST
  if (!bruto) return null

  const ref = referenciaDaPlaylist(bruto)
  if (!ref) return null

  const url = `https://music.apple.com/${ref.loja}/playlist/${ref.slug}/${ref.id}`

  try {
    const res = await fetch(url, { headers: { "User-Agent": UA } })
    if (!res.ok) return null
    const html = await res.text()

    /* `apple:title` ja vem limpo. `og:title` traz " by <curador> on Apple
       Music" colado, entao serve so de ultimo recurso, com o sufixo cortado. */
    const nome =
      metas(html, "apple:title")[0] ??
      metas(html, "og:title")[0]?.replace(/\s+on Apple Music$/, "").replace(/\s+by\s+.+$/, "")
    if (!nome) return null

    const ids = idsDasFaixas(html)
    const segundos = metas(html, "music:song:duration").reduce(
      (soma, iso) => soma + segundosDe(iso),
      0,
    )
    const arte = arteDoPayload(html)

    return {
      id: ref.id,
      loja: ref.loja,
      slug: ref.slug,
      nome,
      curador: arte.curador,
      url: metas(html, "og:url")[0] ?? url,
      capa: arte.capa ?? metas(html, "og:image")[0] ?? "",
      cor: arte.cor,
      totalFaixas: +(metas(html, "music:song_count")[0] ?? 0) || ids.length,
      duracaoMin: Math.round(segundos / 60),
      faixas: await faixasDosIds(ids, ref.loja),
    }
  } catch {
    // O build nunca quebra por causa da playlist.
    return null
  }
}
