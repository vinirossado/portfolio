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
export type Secao = "about" | "skills" | "projects" | "experience" | "github" | "now"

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
    x: 11,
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
    x: 21.6,
    y: 3.0,
    w: 5.6,
    h: 9.6,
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
    w: 11.4,
    h: 5.0,
  },
  {
    id: "terminal",
    papel: "terminal",
    silk: "UART0 · CONSOLE",
    rotuloKey: "placaTerminal",
    /*
      Sem `secao`: esta peca AGE no lugar, como o DIP de idioma e o LED de
      tema. O painel que ela abria era um arquivo de 38 linhas num modal — com
      scroll, e sem nada que o modulo ja nao dissesse.

      O que o painel nunca entregou e o que o seletor sempre quis dizer: as
      duas versoes do codigo dizem a mesma coisa, e comparar e o ponto. Isso
      agora mora no cabecalho do proprio console.
    */
    /*
      Onde estava a metade direita do bloco de projetos. A largura saiu dali e
      nao da CPU porque a CPU e o centro da metafora: encolher o socket para
      abrir espaco custa mais do que a stack de um projeto truncar um item.
    */
    x: 13.2,
    y: 13.2,
    w: 7.6,
    h: 5.0,
  },
  {
    id: "armazenamento",
    papel: "armazenamento",
    silk: "M.2_1 · SATA",
    rotuloKey: "placaTrajetoria",
    secao: "experience",
    x: 27.6,
    y: 13.2,
    w: 5.6,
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
    x: 11,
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
    x: 21.6,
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
    w: 7.5,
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
    w: 4.8,
    h: 2.6,
  },
  {
    id: "led",
    papel: "led",
    silk: "PWR_LED",
    rotuloKey: "placaTema",
    x: 1,
    y: 9.4,
    w: 4.8,
    h: 2.4,
  },
  {
    id: "jumper",
    papel: "jumper",
    silk: "J_CLASSIC",
    rotuloKey: "placaClassico",
    href: "/",
    x: 21.6,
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
  { id: "mem", silk: "MEM_BUS", de: "cpu", deLado: "dir", deDesvio: -1.2, para: "ram", paraLado: "esq", estilo: "hv", faixas: 3 },
  { id: "pcie", silk: "PCIE_BUS", de: "cpu", deLado: "baixo", deDesvio: -2, para: "pcie", paraLado: "topo", paraDesvio: -1.5, estilo: "vhv", faixas: 2 },
  { id: "uart", silk: "UART", de: "cpu", deLado: "baixo", para: "terminal", paraLado: "topo", estilo: "vhv", faixas: 2 },
  { id: "dmi", silk: "DMI", de: "cpu", deLado: "baixo", deDesvio: 4, para: "armazenamento", paraLado: "topo", estilo: "vhv" },
  { id: "pwr", silk: "VCORE", de: "cpu", deLado: "topo", para: "vrm", paraLado: "baixo", estilo: "hv", faixas: 3 },
  { id: "clk", silk: "CLK", de: "cpu", deLado: "dir", deDesvio: 3.6, para: "clock", paraLado: "esq", estilo: "hv" },
  { id: "iobus", silk: "IO_BUS", de: "io", deLado: "dir", para: "cpu", paraLado: "esq", paraDesvio: -2.6, estilo: "vh", faixas: 2 },
  { id: "sw", silk: "SW", de: "dip", deLado: "dir", para: "cpu", paraLado: "esq", estilo: "vh" },
  { id: "pwrsw", silk: "PWR_SW", de: "led", deLado: "dir", para: "cpu", paraLado: "esq", paraDesvio: 2.2, estilo: "hv" },
  { id: "v12", silk: "+12V", de: "forca", deLado: "esq", para: "vrm", paraLado: "dir", estilo: "vh", faixas: 2 },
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
  { id: "dissipador-vrm", x: 8.9, y: 0.9, w: 1.9, h: 2.7 },
  /* x = 6.7 e nao 6.0: o chanfro do SW corta a diagonal entre (5.8, 7.65) e
     (6.55, 8.4), e em 6.0 o dissipador comia essa quina. Foi o censo de
     trilha que apontou, com a coordenada exata. */
  { id: "dissipador-pch", x: 6.7, y: 5.9, w: 2.0, h: 1.9, silk: "PCH" },
]
