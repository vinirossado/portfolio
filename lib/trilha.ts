/**
 * Geometria das trilhas da placa: dois pontos e um estilo de rota viram um
 * `path` de SVG.
 *
 * Por que existe separado de lib/placa.ts: aquele arquivo e a TOPOLOGIA (onde
 * cada peca fica, quem liga em quem) e nao tem conta nenhuma. Este tem toda a
 * conta e nenhum dado do portfolio — e e o unico pedaco da placa que da teste
 * de propriedade de verdade.
 *
 * O detalhe que carrega o visual inteiro e o CHANFRO. Trilha de PCB real nunca
 * vira 90 graus: o canto vivo concentra o campo na quina, acumula acido na
 * corrosao e e ponto de falha, entao a industria roteia a 45. Sem o chanfro o
 * desenho le como mapa de metro; com ele le como placa. E a diferenca entre as
 * duas e uma funcao de 20 linhas.
 */

export type Ponto = { x: number; y: number }

/**
 * Como a rota sai de `de` e chega em `para`.
 *
 * - `hv`  — anda em X primeiro, depois em Y (um canto)
 * - `vh`  — anda em Y primeiro, depois em X (um canto)
 * - `hvh` — dogleg: metade do X, todo o Y, resto do X (dois cantos)
 * - `vhv` — dogleg deitado (dois cantos)
 *
 * O estilo e escolhido a mao na topologia, e nao por um roteador automatico,
 * de proposito: sao 9 barramentos. Um roteador com desvio de obstaculo seria
 * mais codigo do que a placa inteira para resolver um problema que nove
 * escolhas resolvem — e que eu posso conferir olhando.
 */
export type Estilo = "hv" | "vh" | "hvh" | "vhv"

const CASAS = 3

const finito = (n: number) => Number.isFinite(n)

function exigirPonto(p: Ponto, qual: string): void {
  if (!finito(p.x) || !finito(p.y)) {
    throw new RangeError(`trilha: ponto ${qual} precisa de coordenadas finitas`)
  }
}

/**
 * Os cantos da rota, antes do chanfro.
 *
 * Ja vem sem ponto repetido e sem ponto colinear no meio: se `de` e `para`
 * compartilham X ou Y, o canto que o estilo pediria cai sobre a propria reta e
 * sairia como um desvio de comprimento zero no path. A limpeza aqui e o que faz
 * os casos degenerados nao precisarem de ramo em quem chama.
 */
export function vertices(de: Ponto, para: Ponto, estilo: Estilo, deslocMeio = 0): Ponto[] {
  exigirPonto(de, "de")
  exigirPonto(para, "para")
  if (!finito(deslocMeio)) {
    throw new RangeError("trilha: deslocMeio precisa ser um numero finito")
  }

  const meioX = (de.x + para.x) / 2 + deslocMeio
  const meioY = (de.y + para.y) / 2 + deslocMeio

  const crus: Ponto[] =
    estilo === "hv"
      ? [de, { x: para.x, y: de.y }, para]
      : estilo === "vh"
        ? [de, { x: de.x, y: para.y }, para]
        : estilo === "hvh"
          ? [de, { x: meioX, y: de.y }, { x: meioX, y: para.y }, para]
          : [de, { x: de.x, y: meioY }, { x: para.x, y: meioY }, para]

  return limpar(crus)
}

/** Remove ponto duplicado e ponto colinear no meio. */
function limpar(pontos: Ponto[]): Ponto[] {
  const semRepetido = pontos.filter(
    (p, i) => i === 0 || p.x !== pontos[i - 1].x || p.y !== pontos[i - 1].y,
  )

  const saida: Ponto[] = []
  for (const p of semRepetido) {
    const a = saida[saida.length - 2]
    const b = saida[saida.length - 1]
    if (a && b && ((a.x === b.x && b.x === p.x) || (a.y === b.y && b.y === p.y))) {
      saida[saida.length - 1] = p
      continue
    }
    saida.push(p)
  }
  return saida
}

/**
 * Troca cada canto por dois pontos, criando o segmento de 45 graus.
 *
 * O corte e `min(chanfro, perna_de_entrada / 2, perna_de_saida / 2)`. A METADE
 * importa: uma perna curta com canto nas duas pontas tem os dois chanfros
 * comendo o mesmo trecho, e com `min(chanfro, perna)` eles se cruzariam e a
 * trilha andaria para tras. Com a metade isso e impossivel por construcao, sem
 * precisar olhar o canto vizinho.
 */
export function chanfrar(pontos: Ponto[], chanfro: number): Ponto[] {
  if (!finito(chanfro) || chanfro < 0) {
    throw new RangeError("trilha: chanfro precisa ser um numero finito >= 0")
  }
  if (pontos.length < 3 || chanfro === 0) return pontos

  const saida: Ponto[] = [pontos[0]]

  for (let i = 1; i < pontos.length - 1; i++) {
    const anterior = pontos[i - 1]
    const canto = pontos[i]
    const proximo = pontos[i + 1]

    const entradaX = Math.sign(canto.x - anterior.x)
    const entradaY = Math.sign(canto.y - anterior.y)
    const saidaX = Math.sign(proximo.x - canto.x)
    const saidaY = Math.sign(proximo.y - canto.y)

    const pernaEntrada = Math.abs(canto.x - anterior.x) + Math.abs(canto.y - anterior.y)
    const pernaSaida = Math.abs(proximo.x - canto.x) + Math.abs(proximo.y - canto.y)
    const corte = Math.min(chanfro, pernaEntrada / 2, pernaSaida / 2)

    saida.push({ x: canto.x - entradaX * corte, y: canto.y - entradaY * corte })
    saida.push({ x: canto.x + saidaX * corte, y: canto.y + saidaY * corte })
  }

  saida.push(pontos[pontos.length - 1])
  return saida
}

const fmt = (n: number) => {
  const r = Number(n.toFixed(CASAS))
  /* `-0` serializa como "-0" e quebraria a comparacao de determinismo por um
     motivo que nao tem nada a ver com geometria. */
  return String(r === 0 ? 0 : r)
}

/** O `d` do `<path>`: `M` no primeiro ponto, `L` no resto. */
export function paraPath(pontos: Ponto[]): string {
  if (pontos.length === 0) return ""
  const [primeiro, ...resto] = pontos
  const cabeca = `M ${fmt(primeiro.x)} ${fmt(primeiro.y)}`
  return resto.reduce((d, p) => `${d} L ${fmt(p.x)} ${fmt(p.y)}`, cabeca)
}

/**
 * Le de volta os pontos de um `d` produzido por `paraPath`.
 *
 * Nao e um parser de SVG: entende so `M`/`L` com dois numeros, que e tudo que
 * este modulo emite. Existe porque as propriedades afirmam sobre os PONTOS do
 * path, e afirmar sobre a string seria afirmar sobre a formatacao.
 */
export function pontosDoPath(d: string): Ponto[] {
  const numeros = d.match(/-?\d+(?:\.\d+)?/g) ?? []
  const pontos: Ponto[] = []
  for (let i = 0; i + 1 < numeros.length; i += 2) {
    pontos.push({ x: Number(numeros[i]), y: Number(numeros[i + 1]) })
  }
  return pontos
}

/**
 * A rota pronta, em unidades da grade da placa.
 *
 * `deslocMeio` so faz efeito nos estilos de dogleg, e existe por causa das
 * faixas paralelas. Num dogleg as duas ancoras ficam em bordas HORIZONTAIS,
 * entao o desvio de faixa anda em X nas duas pontas — e a perna do meio, que e
 * horizontal, cairia no mesmo Y para todas as faixas: tres trilhas desenhadas
 * por cima uma da outra. Deslocando o meio junto, as faixas ficam de fato
 * paralelas no trecho inteiro.
 */
export function trilha(de: Ponto, para: Ponto, estilo: Estilo, chanfro = 1, deslocMeio = 0): string {
  return paraPath(chanfrar(vertices(de, para, estilo, deslocMeio), chanfro))
}

/**
 * Trilha com meandro: o zigue-zague de casamento de comprimento.
 *
 * E o detalhe mais reconhecivel de uma placa-mae e ele existe por um motivo
 * fisico: num barramento paralelo todos os bits tem de chegar juntos, e trilhas
 * de comprimentos diferentes chegam em instantes diferentes. Entao a curta e
 * ALONGADA de proposito, serpenteando, ate empatar com a longa.
 *
 * Eixo obrigatoriamente alinhado — meandro em diagonal nao existe em placa, e
 * aceitar um aqui so adiaria o erro para o desenho.
 *
 * `voltas` sao as corcovas; `amplitude` e a altura de cada uma, perpendicular
 * ao percurso. O chanfro de 45 graus entra depois, por `chanfrar`, igual ao
 * resto do modulo.
 */
export function serpentina(
  de: Ponto,
  para: Ponto,
  { voltas = 4, amplitude = 0.5 }: { voltas?: number; amplitude?: number } = {},
): Ponto[] {
  exigirPonto(de, "de")
  exigirPonto(para, "para")
  if (!Number.isInteger(voltas) || voltas < 1) {
    throw new RangeError("serpentina: voltas precisa ser inteiro >= 1")
  }
  if (!finito(amplitude) || amplitude <= 0) {
    throw new RangeError("serpentina: amplitude precisa ser um numero finito > 0")
  }

  const horizontal = de.y === para.y
  const vertical = de.x === para.x
  if (horizontal === vertical) {
    throw new RangeError("serpentina: os pontos precisam estar alinhados em um eixo so")
  }

  /* Trabalha em (avanco, desvio) e so no fim volta para (x, y). Assim a conta
     e escrita uma vez e serve para os dois eixos. */
  const inicio = horizontal ? de.x : de.y
  const fim = horizontal ? para.x : para.y
  const base = horizontal ? de.y : de.x
  const passo = (fim - inicio) / voltas

  const pontos: Ponto[] = []
  const por = (avanco: number, desvio: number): Ponto =>
    horizontal ? { x: avanco, y: base + desvio } : { x: base + desvio, y: avanco }

  pontos.push(por(inicio, 0))
  for (let k = 0; k < voltas; k++) {
    const corcova = inicio + k * passo
    const lado = k % 2 === 0 ? amplitude : -amplitude
    pontos.push(por(corcova + passo / 4, 0))
    pontos.push(por(corcova + passo / 4, lado))
    pontos.push(por(corcova + (passo * 3) / 4, lado))
    pontos.push(por(corcova + (passo * 3) / 4, 0))
  }
  pontos.push(por(fim, 0))

  return pontos
}

/**
 * Atraso do pulso de uma trilha, em segundos.
 *
 * Derivado do id por hash, e nao por `Math.random`, por uma razao de runtime e
 * nao de estilo: o site e `output: 'export'`, o HTML sai no build e o React
 * rehidrata no cliente. Valor aleatorio sairia diferente nos dois lados e o
 * React reclamaria de divergencia — alem de a placa piscar diferente a cada
 * recarga, que e exatamente a impressao de enfeite que o pulso deveria evitar.
 *
 * `passos` e quantas fatias de `intervalo` existem; o atraso cai em uma delas.
 */
export function atraso(id: string, passos = 7, intervalo = 0.45): number {
  if (!Number.isInteger(passos) || passos < 1) {
    throw new RangeError("atraso: passos precisa ser inteiro >= 1")
  }
  if (!finito(intervalo) || intervalo < 0) {
    throw new RangeError("atraso: intervalo precisa ser um numero finito >= 0")
  }

  let h = 2166136261
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (Math.abs(h) % passos) * intervalo
}
