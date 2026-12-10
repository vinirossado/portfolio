/**
 * Fonte unica dos anos de experiencia.
 *
 * Antes havia tres numeros diferentes na pagina: o badge do hero mostrava "8+"
 * (default hardcoded do componente, que o page.tsx nunca sobrescrevia), o
 * terminal ao lado mostrava 9 (`yearsOfExperience + 1`) e o skills.tsx
 * calculava 9 por conta propria. Dois deles apareciam na mesma tela.
 */
export const CARREIRA_INICIO = 2017

export const anosDeExperiencia = () => new Date().getFullYear() - CARREIRA_INICIO

/**
 * Empresa atual. Fica aqui pela mesma razao dos anos de experiencia: o nome
 * aparece no Hero, no /now e na timeline de experiencia — tres lugares que
 * antes so ficavam em sincronia por disciplina. O texto traduzido continua
 * no language-provider; aqui fica so o que nao se traduz (nome e URL).
 */
export const EMPRESA_ATUAL = {
  nome: "The LEGO Group",
  url: "https://www.lego.com",
  /* Primeiro dia. Serve para calcular ha quanto tempo estou em F#, que
     comecou junto com o cargo — assim o numero se atualiza sozinho em vez
     de virar um "1 mes" mentiroso daqui a um ano. */
  inicio: "2026-09-01",
} as const

/**
 * Tempo decorrido desde uma data ISO, em anos fracionarios.
 *
 * Fracionario de proposito: skills com menos de um ano existem (F# tem
 * semanas), e o formatador na secao de skills decide se mostra meses ou anos.
 * Um `Math.floor` aqui faria uma skill nova valer zero.
 *
 * Arredonda para MESES INTEIROS, e isso importa: o site e `output: 'export'`,
 * entao o HTML e gerado no build e servido por dias, enquanto o cliente
 * recalcula na hora de abrir. Um valor continuo divergiria entre os dois e
 * quebraria a hidratacao (a largura da barra sairia diferente). Em meses
 * inteiros o numero so muda uma vez por mes — e o rebuild diario cobre isso.
 */
const MS_POR_MES = (365.25 / 12) * 24 * 60 * 60 * 1000

export const anosDesde = (iso: string) =>
  Math.round((Date.now() - new Date(iso).getTime()) / MS_POR_MES) / 12

/**
 * Onde eu moro — nao onde a empresa fica.
 *
 * A placa dizia "BILLUND, DK" em quatro lugares, que e onde a LEGO esta e nao
 * onde eu estou. Uma constante so porque quatro copias de um fato pessoal e
 * quatro chances de ele envelhecer em lugares diferentes.
 *
 * O que fala da EMPRESA (o texto de `exp0Location`, o do `/now`, a descricao
 * em `app/layout.tsx`) continua dizendo Billund de proposito: aquilo e o
 * endereco do time, nao o meu.
 */
export const CIDADE = "Aarhus, DK"

/**
 * A trajetoria em NUMEROS, da mais recente para a mais antiga.
 *
 * Existe porque a placa (/placa) desenha a carreira como uma barra de tempo, e
 * o periodo que `components/experience.tsx` mostra e uma string traduzida
 * ("Set 2026 - Presente", "2022 - 2026"): bom para ler, impossivel de medir, e
 * diferente em cada um dos quatro idiomas.
 *
 * Nome de empresa nao se traduz, entao mora aqui junto com o resto do que e
 * proprio — mesma divisao que `EMPRESA_ATUAL` ja seguia. O texto de cargo,
 * descricao e responsabilidade continua no language-provider.
 *
 * So o ano de inicio: o fim de uma passagem e o inicio da seguinte, e guardar
 * os dois abriria espaco para eles discordarem.
 */
export type Passagem = { empresa: string; de: number }

export const TRAJETORIA: Passagem[] = [
  { empresa: "The LEGO Group", de: 2026 },
  { empresa: "Riverty", de: 2022 },
  { empresa: "MAGIT", de: 2020 },
  { empresa: "GooWe", de: 2019 },
  { empresa: "Onsoft Web", de: 2018 },
  { empresa: "Freelance", de: CARREIRA_INICIO },
]

/**
 * O ano corrente com a fracao do ano ja decorrida, em MESES INTEIROS.
 *
 * Existe porque a barra da carreira terminava no ano cheio, e a passagem atual
 * comecou neste mesmo ano: `2026 - 2026 = 0` dava um segmento de largura zero,
 * e o emprego de hoje — o unico pintado em ambar — era o unico invisivel na
 * barra.
 *
 * Meses inteiros e nao dias pelo motivo de sempre neste repo: o site e
 * `output: 'export'`, o HTML sai no build e o cliente recalcula ao abrir. Um
 * valor continuo divergiria entre os dois e quebraria a hidratacao.
 */
export const anoFracionarioAtual = () => {
  const agora = new Date()
  return agora.getFullYear() + agora.getMonth() / 12
}

export type Segmento = Passagem & { ate: number; fracao: number }

/**
 * A trajetoria virada em segmentos de barra, do mais antigo para o mais novo.
 *
 * `fracao` e a largura do segmento na barra, e as fracoes somam 1 por
 * construcao — e o que permite desenhar a barra com `flex-grow` sem ninguem
 * calcular porcentagem no JSX.
 */
export function segmentosDaCarreira(ate = anoFracionarioAtual(), trajetoria = TRAJETORIA): Segmento[] {
  if (trajetoria.length === 0) {
    throw new RangeError("segmentosDaCarreira: trajetoria vazia")
  }

  const decrescente = trajetoria.every((p, i) => i === 0 || p.de <= trajetoria[i - 1].de)
  if (!decrescente) {
    throw new RangeError("segmentosDaCarreira: TRAJETORIA precisa estar da mais recente para a mais antiga")
  }

  const inicio = trajetoria[trajetoria.length - 1].de
  const total = ate - inicio
  if (total <= 0) {
    throw new RangeError("segmentosDaCarreira: o ano final precisa ser depois do inicio da carreira")
  }

  /* Invertido: a barra e lida da esquerda (mais antigo) para a direita. */
  return [...trajetoria].reverse().map((passagem, i, antigas) => {
    const fim = i === antigas.length - 1 ? ate : antigas[i + 1].de
    return { ...passagem, ate: fim, fracao: (fim - passagem.de) / total }
  })
}
