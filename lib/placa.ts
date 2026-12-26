import type { Estilo } from "@/lib/trilha"

/**
 * A TOPOLOGIA da placa: onde cada peca fica e quem liga em quem.
 *
 * Dado, nao apresentacao — pelo mesmo motivo que lib/projetos.ts e
 * lib/skills.tsx existem. A conta mora em lib/trilha.ts; aqui so tem numero
 * escrito a mao, e e justamente por isso que `validarPlaca` existe e roda em
 * teste sobre a PLACA real: coordenada digitada e o tipo de dado que ninguem
 * revisa duas vezes.
 *
 * A grade e em unidades, nao em pixels. O componente converte para
 * porcentagem, entao a placa escala sem recalcular nada.
 */

export type Grade = { largura: number; altura: number }

/*
  34 x 19 = 1.789, que e 16:9 arredondado.

  A grade original era 30 x 24 (1.25), proporcao de placa ATX de verdade — e
  errada aqui, porque a placa nao esta numa caixa, esta numa TELA. Em 1.25 ela
  sobrava altura e faltava largura em qualquer monitor, e o resultado era uma
  placa pequena no meio de uma pagina grande. Em 16:9 ela preenche a janela, e
  e a janela que vira a placa.
*/
export const GRADE: Grade = { largura: 34, altura: 19 }

/** O que a peca E, em hardware. Decide o desenho do corpo, nao o destino. */
export type Papel =
  | "cpu"
  | "ram"
  | "pcie"
  | "armazenamento"
  | "vrm"
  | "clock"
  | "io"
  | "forca"
  | "dip"
  | "led"
  | "jumper"
  | "terminal"

export type Porta = { rotulo: string; href: string; icone: "github" | "linkedin" | "medium" | "instagram" }

/**
 * As secoes que abrem SOBRE a placa, em painel, em vez de navegar para fora.
 *
 * Esta uniao e o contrato com `components/placa/painel.tsx`: adicionar um valor
 * aqui sem desenhar o painel correspondente vira erro de compilacao.
 */
export type Secao = "about" | "skills" | "projects" | "experience" | "github" | "now" | "codigo"

/** O retangulo que uma coisa ocupa na grade. Peca e ornamento compartilham. */
export type Footprint = { x: number; y: number; w: number; h: number }

export type Peca = Footprint & {
  id: string
  papel: Papel
  /** Serigrafia: o que estaria impresso na placa em branco, ao lado da peca. */
  silk: string
  /** Chave do language-provider. Reusa a chave da secao sempre que ela existe. */
  rotuloKey: string
  /**
   * A secao que a peca abre, em painel sobre a placa.
   *
   * Em painel e nao em navegacao: a placa e a pagina, entao clicar num
   * componente nao pode te tirar dela. Era o que a primeira versao fazia —
   * cada peca era um link para `/#secao`, o clique levava para outro documento
   * e a placa sumia. Do lado de ca o clique parecia nao ter feito nada.
   */
  secao?: Secao
  /**
   * A moldura NAO vira botao: quem abre o painel e um controle dentro do corpo.
   *
   * Existe por causa do console, que ja tem botoes proprios (as abas C#/F#).
   * Uma peca-botao com botoes dentro e `<button>` aninhado — HTML invalido, e
   * na pratica o clique na aba subiria e abriria o painel em vez de trocar a
   * linguagem. E a mesma regra que ja valia para o DIP e o I/O, dita para o
   * caso em que a peca TAMBEM tem um destino.
   */
  abrePeloCorpo?: true
  /** Saida para fora do site, ou para a vista classica. */
  href?: string
  externo?: boolean
  /** Portas individuais, para o I/O traseiro — cada uma e um link proprio. */
  portas?: Porta[]
}

/*
  A posicao de cada peca segue o layout ATX de verdade, e isso nao e preciosismo
  — e o que faz alguem que ja montou um PC reconhecer a placa antes de ler um
  rotulo. I/O traseiro na borda de cima a esquerda, socket no centro-alto, DIMMs
  verticais a direita do socket, VRM entre o socket e a borda, 24-pin na borda
  direita, PCIe horizontal embaixo a esquerda, armazenamento no canto de baixo a
  direita, header de painel frontal na borda de baixo.

  Cada destino aparece EXATAMENTE uma vez. Foi restricao de desenho: duas pecas
  apontando para a mesma secao fariam a metafora mentir.
*/
export const PECAS: Peca[] = [
  {
    id: "cpu",
    papel: "cpu",
    silk: "U1 · VR-2017",
    rotuloKey: "about",
    secao: "about",
    x: 12.5,
    y: 4.2,
    w: 9,
    h: 8.4,
  },
  {
    id: "ram",
    papel: "ram",
    silk: "DIMM_A1–A4",
    rotuloKey: "skills",
    secao: "skills",
    /*
      Trocou de lugar com o console, e a troca custou a fidelidade ao ATX: DIMM
      de verdade fica em pe ao lado do socket, nao deitado abaixo dele. Foi
      pago de propria vontade, por uma razao que vence a metafora — o que cada
      peca PRECISA de espaco e diferente.

      O Skills abre painel: o modulo e um resumo, e resumo cabe em qualquer
      caixa. O console nao tinha para onde abrir sem um clique, e o codigo que
      ele mostra tem 38 linhas de ate 65 colunas — isso so cabe numa caixa
      alta. Dar a caixa alta a peca que nao precisa dela era o desenho errado.

      O pente continua em pe dentro do corpo (ver CorpoRam): a caixa deitou, o
      componente nao.
    */
    x: 13.2,
    y: 13.2,
    w: 8.8,
    h: 5.0,
  },
  {
    id: "pcie",
    papel: "pcie",
    silk: "PCIE_X16_1",
    rotuloKey: "projects",
    secao: "projects",
    /*
      Toda a faixa de baixo comeca em y = 13.2, e os 0.6 ate a base da CPU
      (12.6) sao corredor de trilha, nao folga estetica: por ali passam as duas
      faixas do PCIE_BUS, o UART0 e o DMI, todos deslocados +-0.21 do meio. Com
      0.4 de corredor a faixa de cima do PCIE_BUS caiu dentro do footprint da
      CPU, e o teste de "nenhuma trilha atravessa peca" reprovou antes de
      aparecer na tela.
    */
    x: 1,
    y: 13.2,
    w: 12.0,
    h: 5.0,
  },
  {
    id: "terminal",
    papel: "terminal",
    silk: "UART0 · CONSOLE",
    rotuloKey: "placaTerminal",
    /*
      Abre painel, mas NAO pela moldura — por isso `abrePeloCorpo`.

      O painel ja foi removido uma vez, e a justificativa era boa: ele era F#
      sozinho, sem o seletor, e nao dizia nada que o modulo ja nao dissesse. O
      seletor resolveu aquilo. O que nenhuma das duas versoes resolveu e o
      tamanho: o modulo mostra 13 das 32 linhas do F# porque e so isso que cabe
      em 5.0 unidades de altura, e nenhum slot desta placa comporta 32 linhas
      de 65 colunas em corpo legivel — a placa inteira tem de caber numa tela.

      Entao o modulo e a VITRINE (digita, deixa escolher a linguagem, mostra o
      comeco) e o painel e a LEITURA (as duas linguagens inteiras, em px, com
      rolagem). Sao papeis diferentes, nao a mesma coisa em dois tamanhos.
    */
    secao: "codigo",
    abrePeloCorpo: true,
    /*
      A coluna a direita do socket, que era dos DIMMs. Trocaram de lugar.

      Esteve na faixa de baixo em 7.0 x 5.0 e o problema era de ALTURA: 5.0
      comporta 13.9 linhas de codigo, e os arquivos tem 35 e 38. O console
      mostrava onze linhas e parava; alargar resolvia o corte lateral e nao
      tocava no corte de baixo.

      Em 6.8 x 9.6 os dois arquivos aparecem INTEIROS, sem corte e sem rolagem.
      A aritmetica que prova isso mora em `lib/console-janela.ts`, derivada
      DESTES numeros, e um teste a roda sobre os snippets — repeti-la aqui
      criaria um segundo lugar para a mesma conta discordar de si mesma.

      A largura e o maximo que a placa comporta, entre dois limites medidos:

      - 22.2 a esquerda. Abaixo disso a CLK cruza o footprint — em 22.1 o
        teste reprova com `clk em (22.13, 12.28)`. O corredor entre a CPU
        (termina em 21.5) e o console e da trilha.
      - 30.2 a direita, os mesmos 0.2 que o ATX_24P abriu ao alinhar com o
        M.2 em 33.2. Encostar nele passa nos testes, mas o +12V desce colado
        em 30.4.

      Da 65 colunas, e a linha mais longa do C# tem 65: cabe sem folga. A
      aritmetica mora em `lib/console-janela.ts`, derivada DESTES numeros.
    */
    x: 22.2,
    y: 3.0,
    w: 8.0,
    h: 9.6,
  },
  {
    id: "armazenamento",
    papel: "armazenamento",
    silk: "M.2_1 · SATA",
    rotuloKey: "placaTrajetoria",
    secao: "experience",
    x: 28.2,
    y: 13.2,
    w: 5.0,
    h: 5.0,
  },
  {
    id: "vrm",
    papel: "vrm",
    silk: "VRM_PWM",
    rotuloKey: "githubActivity",
    secao: "github",
    /* h = 2.8 e nao 2.2: a peca passou a desenhar as tres linguagens como
       barras, e tres linhas nao cabiam em 2.2. Sobra 0.6 ate a CPU, que e o
       corredor do VCORE. */
    x: 12.5,
    y: 0.8,
    w: 9,
    h: 2.8,
  },
  {
    id: "clock",
    papel: "clock",
    silk: "XTAL1",
    rotuloKey: "now",
    secao: "now",
    x: 22.2,
    y: 13.2,
    w: 5.2,
    h: 2.6,
  },
  {
    id: "io",
    papel: "io",
    silk: "REAR_IO",
    rotuloKey: "contactMe",
    x: 1,
    y: 1,
    w: 7.4,
    h: 3.2,
    portas: [
      { rotulo: "GitHub", href: "https://www.github.com/vinirossado", icone: "github" },
      { rotulo: "LinkedIn", href: "https://www.linkedin.com/in/viniciusrossado/", icone: "linkedin" },
      { rotulo: "Medium", href: "https://medium.com/@viniciusrossado", icone: "medium" },
      { rotulo: "Instagram", href: "https://www.instagram.com/vinirossado", icone: "instagram" },
    ],
  },
  {
    id: "forca",
    papel: "forca",
    silk: "ATX_24P",
    rotuloKey: "buyMeACoffee",
    href: "https://buymeacoffee.com/qY3QfHG",
    externo: true,
    /* 30.4 e nao 30.2: alinha a borda direita com a do M.2 logo abaixo (33.2)
       e devolve 0.2 de largura ao console, que e onde 0.2 vira fonte legivel.
       A peca nao encolheu — andou. */
    x: 30.4,
    y: 3.0,
    w: 2.8,
    h: 5.4,
  },
  {
    id: "dip",
    papel: "dip",
    silk: "SW_LANG",
    rotuloKey: "placaIdioma",
    x: 1,
    y: 5.6,
    w: 5.0,
    h: 2.6,
  },
  {
    id: "led",
    papel: "led",
    silk: "PWR_LED",
    rotuloKey: "placaTema",
    x: 1,
    y: 9.4,
    w: 5.0,
    h: 2.4,
  },
  {
    id: "jumper",
    papel: "jumper",
    silk: "J_CLASSIC",
    rotuloKey: "placaClassico",
    href: "/classico",
    x: 22.2,
    y: 16.4,
    w: 5.2,
    h: 1.8,
  },
]

export type Lado = "topo" | "baixo" | "esq" | "dir"

export type Barramento = {
  id: string
  /** Serigrafia do barramento, impressa ao lado da trilha. */
  silk: string
  de: string
  deLado: Lado
  deDesvio?: number
  para: string
  paraLado: Lado
  paraDesvio?: number
  estilo: Estilo
  /** Trilhas paralelas. O barramento de memoria e largo porque e largo. */
  faixas?: number
}

/*
  O `estilo` de cada rota foi escolhido para a trilha nao atravessar peca
  nenhuma. Nao ha roteador com desvio de obstaculo aqui de proposito: sao nove
  barramentos, e nove escolhas que eu confiro olhando custam menos que um
  algoritmo que eu teria de testar.

  `J_CLASSIC` nao tem barramento, e isso e fiel: header de painel frontal liga
  por camada interna, nao por trilha visivel na camada de cima.
*/
export const BARRAMENTOS: Barramento[] = [
  /* MEM e UART trocaram de forma junto com as pecas: o barramento de memoria
     agora desce para a faixa de baixo e o do console sai pela direita. Sao as
     mesmas duas rotas de antes, com os destinos trocados. */
  /*
     Tres faixas RETAS, descendo da CPU para o pente. `paraDesvio: -0.6` alinha
     a chegada com a saida — a CPU tem o meio de baixo em x = 17 e o pente em
     17.6 — e `vh` leva cada faixa direto para baixo.

     `vh` e nao `vhv`, e essa e a parte que custou. Em `vhv` o deslocamento da
     faixa desloca junto a PERNA DO MEIO, e tres faixas a 0.42 de passo
     espalham 0.84 num corredor de 0.6: a primeira caiu dentro da CPU, em
     (16.58, 12.54), e o teste de trilha reprovou com a coordenada.

     Alinhar os dois x deveria ter resolvido sozinho — com `de.x === para.x` o
     `limpar` dissolve o dogleg de comprimento zero. Nao resolveu: 17 + (-0.42)
     e 17.6 + (-1.02) nao sao o MESMO float, a igualdade estrita falha por um
     bit, sobra um dogleg microscopico, e o chanfro de 0.9 o transforma numa
     bisel de verdade subindo ate 12.54. `vh` nao tem perna do meio para
     deslocar, entao a questao nao se coloca.
  */
  { id: "mem", silk: "MEM_BUS", de: "cpu", deLado: "baixo", para: "ram", paraLado: "topo", paraDesvio: -0.6, estilo: "vh", faixas: 3 },
  { id: "pcie", silk: "PCIE_BUS", de: "cpu", deLado: "baixo", deDesvio: -2, para: "pcie", paraLado: "topo", paraDesvio: -1.5, estilo: "vhv", faixas: 2 },
  { id: "uart", silk: "UART", de: "cpu", deLado: "dir", deDesvio: -1.2, para: "terminal", paraLado: "esq", estilo: "hv", faixas: 2 },
  { id: "dmi", silk: "DMI", de: "cpu", deLado: "baixo", deDesvio: 4, para: "armazenamento", paraLado: "topo", estilo: "vhv" },
  { id: "pwr", silk: "VCORE", de: "cpu", deLado: "topo", para: "vrm", paraLado: "baixo", estilo: "hv", faixas: 3 },
  { id: "clk", silk: "CLK", de: "cpu", deLado: "dir", deDesvio: 3.6, para: "clock", paraLado: "esq", estilo: "hv" },
  { id: "iobus", silk: "IO_BUS", de: "io", deLado: "dir", para: "cpu", paraLado: "esq", paraDesvio: -2.6, estilo: "vh", faixas: 2 },
  { id: "sw", silk: "SW", de: "dip", deLado: "dir", para: "cpu", paraLado: "esq", estilo: "vh" },
  { id: "pwrsw", silk: "PWR_SW", de: "led", deLado: "dir", para: "cpu", paraLado: "esq", paraDesvio: 2.2, estilo: "hv" },
  /* `paraDesvio: -0.6` sobe a curva, e isso e geometria e nao gosto.

     Em `vh` o canto fica na ALTURA do destino: com o VRM centrado em y = 2.2 a
     trilha virava em (30.4, 2.41) e o chanfro de 0.9 jogava um bisel de 45
     graus de volta para dentro, atravessando a linha y = 3.0 — que e o topo do
     console — em x = 29.99. Era isso, e nao a peca vizinha, que travava a
     largura do console em 6.8.

     Subindo o destino para y = 1.6, o bisel inteiro termina em 2.71, acima do
     console. A trilha nao mudou de rota nem de aparencia; mudou de altura. */
  { id: "v12", silk: "+12V", de: "forca", deLado: "esq", para: "vrm", paraLado: "dir", paraDesvio: -0.6, estilo: "vh", faixas: 2 },
]

/**
 * O que ocupa espaco na placa sem ser clicavel: dissipadores.
 *
 * Nao sao pecas porque nao levam a lugar nenhum, e nao sao serigrafia porque
 * tem volume. Precisam existir como DADO, e nao so como desenho, por dois
 * motivos: os componentes discretos precisam saber que aquele vao esta
 * ocupado, e as coordenadas sao digitadas a mao como as das pecas — entao
 * merecem o mesmo teste de colisao.
 *
 * O dissipador do PCH fica onde a serigrafia "PCH" estava sozinha. Era o mesmo
 * defeito dos designadores antes dos discretos: um rotulo sem o rotulado.
 */
export type Ornamento = Footprint & {
  id: string
  /** Impresso em cima, como a marca que vem estampada no dissipador. */
  silk?: string
}

export const ORNAMENTOS: Ornamento[] = [
  { id: "dissipador-vrm", x: 8.9, y: 0.9, w: 2.6, h: 2.7 },
  /* x = 6.7 e nao 6.0: o chanfro do SW corta a diagonal entre (5.8, 7.65) e
     (6.55, 8.4), e em 6.0 o dissipador comia essa quina. Foi o censo de
     trilha que apontou, com a coordenada exata. */
  { id: "dissipador-pch", x: 6.9, y: 6.2, w: 2.0, h: 1.9, silk: "PCH" },
]

/**
 * O que esta impresso ou furado no substrato: furos de fixacao, cruzes de
 * alinhamento e serigrafia fixa.
 *
 * Isto era desenho solto dentro de `substrato.tsx`, e por isso NADA sabia que
 * aquele espaco estava ocupado. Dois defeitos sairam disso ao mesmo tempo: um
 * transistor nasceu em cima do "VR-MB · REV 2.0", porque `celulasLivres` so
 * conhecia pecas; e uma trilha passou por dentro de um furo de fixacao, que em
 * placa de verdade e impossivel — o furo atravessa a placa.
 *
 * Como dado, os tres entram no censo junto com o resto. `w`/`h` sao a caixa
 * que a marca ocupa; para furo e fiducial o centro e `x + w/2`.
 */
export type Marca = Footprint & {
  id: string
  tipo: "furo" | "fiducial" | "texto"
  /** So para `texto`: o que vai impresso. */
  texto?: string
}

const furo = (id: string, cx: number, cy: number): Marca => ({
  id,
  tipo: "furo",
  x: cx - 0.45,
  y: cy - 0.45,
  w: 0.9,
  h: 0.9,
})

const fiducial = (id: string, cx: number, cy: number): Marca => ({
  id,
  tipo: "fiducial",
  x: cx - 0.3,
  y: cy - 0.3,
  w: 0.6,
  h: 0.6,
})

export const MARCAS: Marca[] = [
  /* Furos onde o padrao ATX os coloca: bordas e meio. */
  furo("h1", 0.5, 0.5),
  furo("h2", 9.6, 0.5),
  furo("h3", 33.5, 0.5),
  furo("h4", 0.5, 12.4),
  /* Era (21.1, 12.3), e o CLK passava por dentro dele — o censo apontou com a
     coordenada exata, (20.71, 12.00). Subiu para o corredor de 1.6 entre a CPU
     e a RAM, onde nenhuma trilha corre. */
  furo("h5", 22.25, 10.2),
  furo("h6", 0.5, 18.5),
  furo("h7", 21.1, 18.6),
  furo("h8", 33.5, 18.5),

  /* Cruzes de alinhamento: servem a maquina de montagem, nao ao olho — e e
     justamente por serem inuteis aqui que fazem a placa parecer real. */
  fiducial("f1", 7.4, 12.4),
  fiducial("f2", 29.2, 10.6),

  /* Serigrafia fixa. A caixa e a do TEXTO, nao do ponto de ancoragem: largura
     medida em ~0.26 unidades por caractere no corpo de 0.42. */
  { id: "rev", tipo: "texto", texto: "VR-MB · REV 2.0", x: 0.9, y: 12.1, w: 4.2, h: 0.7 },
  { id: "fp", tipo: "texto", texto: "FP_AUDIO", x: 29.0, y: 12.1, w: 2.4, h: 0.7 },
]

/**
 * A grade da PLACA FISICA, maior que a grade das pecas.
 *
 * As 12 pecas vivem num retangulo de 34x19 (`GRADE`). O substrato nao precisa
 * parar ali: placa E-ATX de verdade tem areas grandes e esparsas, so cobre,
 * serigrafia e componente discreto. Numa tela ultrawide — 3.6:1 contra 1.79:1
 * da area de pecas — e isso que preenche a sobra, em vez de fundo vazio.
 *
 * A largura e um TETO, nao uma medida: o SVG da extensao usa
 * `preserveAspectRatio="xMidYMid slice"`, entao ele cobre o container e corta
 * o que sobra nas laterais. A escala vertical e `altura_px / 19` nos dois
 * casos — e por isso que a hachura da extensao tem exatamente o mesmo tamanho
 * da hachura sob as pecas, sem ninguem medir nada em JS.
 *
 * 72 e nao 100 porque o teto tem de ser o da TELA MAIS LARGA QUE EXISTE, nao
 * um numero redondo. A mais larga em uso e 32:9 (5120x1440), que com 19 de
 * altura mostra 3.56 x 19 = 67.6 unidades; 72 cobre isso com folga.
 *
 * O numero importa em bytes: cada unidade a mais da grade larga e area que
 * recebe componente discreto, e componente discreto e SVG no HTML de todo
 * mundo. Com 100 o `index.html` saiu de 133 KB para 344 KB — 369 corpos, a
 * maioria em coordenada que nenhuma tela chega a mostrar. O repo ja tem esse
 * precedente escrito em lib/github.ts: trocar peso de rede por peso de rede
 * nao e otimizacao.
 */
export const GRADE_LARGA: Grade = { largura: 72, altura: 19 }

/** Onde a area das pecas comeca, dentro da grade larga. */
export const DESLOCAMENTO = (GRADE_LARGA.largura - GRADE.largura) / 2

/**
 * A area das pecas, em coordenadas da grade larga.
 *
 * E um ocupante como qualquer outro: serve para o calculo das celulas livres
 * da extensao saber que o centro ja esta tomado.
 */
export const AREA_DAS_PECAS: Footprint = {
  x: DESLOCAMENTO,
  y: 0,
  w: GRADE.largura,
  h: GRADE.altura,
}

/**
 * Furos e serigrafia que so existem quando ha placa sobrando.
 *
 * Em coordenadas da grade larga. Ficam longe do centro de proposito: perto da
 * area das pecas eles competem com o que importa, e longe demais eles caem no
 * corte do `slice` em tela estreita — o que e aceitavel, porque ali nao ha
 * sobra para preencher.
 */
export const MARCAS_DA_EXTENSAO: Marca[] = [
  { id: "xh1", tipo: "furo", x: 14.2, y: 2.6, w: 0.9, h: 0.9 },
  { id: "xh2", tipo: "furo", x: 14.2, y: 15.6, w: 0.9, h: 0.9 },
  { id: "xh3", tipo: "furo", x: 56.9, y: 2.6, w: 0.9, h: 0.9 },
  { id: "xh4", tipo: "furo", x: 56.9, y: 15.6, w: 0.9, h: 0.9 },
  { id: "xh5", tipo: "furo", x: 14.2, y: 9.1, w: 0.9, h: 0.9 },
  { id: "xh6", tipo: "furo", x: 56.9, y: 9.1, w: 0.9, h: 0.9 },
  /*
    Sem serigrafia aqui, e isto e decisao e nao esquecimento.

    A faixa visivel da extensao depende da largura da TELA — o `slice` corta o
    que sobra —, entao qualquer texto tem uma largura de janela em que ele
    aparece pela metade. Foi o que aconteceu: "ASSY REV 2.0" saiu cortado no
    meio da palavra em 1440px. Nao ha posicao que resolva, so larguras em que
    o defeito nao aparece.

    Furo e componente discreto nao tem esse problema: sao pequenos, e um deles
    cortado pela borda e exatamente o que a borda de uma placa faz.
  */
]
