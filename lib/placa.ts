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

export const GRADE: Grade = { largura: 30, altura: 24 }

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

export type Porta = { rotulo: string; href: string; icone: "github" | "linkedin" | "medium" | "instagram" }

export type Peca = {
  id: string
  papel: Papel
  /** Serigrafia: o que estaria impresso na placa em branco, ao lado da peca. */
  silk: string
  /** Chave do language-provider. Reusa a chave da secao sempre que ela existe. */
  rotuloKey: string
  /**
   * Ancora na pagina principal, URL externa, ou ausente quando a peca age na
   * propria placa (DIP de idioma, LED de tema).
   */
  destino?: string
  externo?: boolean
  /** Portas individuais, para o I/O traseiro — cada uma e um link proprio. */
  portas?: Porta[]
  x: number
  y: number
  w: number
  h: number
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
    destino: "/#about",
    x: 10,
    y: 4.6,
    w: 8,
    h: 7.8,
  },
  {
    id: "ram",
    papel: "ram",
    silk: "DIMM_A1–A4",
    rotuloKey: "skills",
    destino: "/#skills",
    x: 20,
    y: 3.4,
    w: 5.6,
    h: 10,
  },
  {
    id: "pcie",
    papel: "pcie",
    silk: "PCIE_X16_1",
    rotuloKey: "projects",
    destino: "/#projects",
    x: 1,
    y: 13.6,
    w: 15,
    h: 8,
  },
  {
    id: "armazenamento",
    papel: "armazenamento",
    silk: "M.2_1 · SATA",
    rotuloKey: "professionalExperience",
    destino: "/#experience",
    x: 24.6,
    y: 14.2,
    w: 4.6,
    h: 5.6,
  },
  {
    id: "vrm",
    papel: "vrm",
    silk: "VRM_PWM",
    rotuloKey: "githubActivity",
    destino: "/#github",
    x: 10,
    y: 0.9,
    w: 8,
    h: 2.4,
  },
  {
    id: "clock",
    papel: "clock",
    silk: "XTAL1",
    rotuloKey: "now",
    destino: "/#now",
    x: 19.4,
    y: 15.4,
    w: 4.2,
    h: 3,
  },
  {
    id: "io",
    papel: "io",
    silk: "REAR_IO",
    rotuloKey: "contactMe",
    x: 1,
    y: 1.2,
    w: 7,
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
    destino: "https://buymeacoffee.com/qY3QfHG",
    externo: true,
    x: 26.6,
    y: 3.4,
    w: 2.6,
    h: 5,
  },
  {
    id: "dip",
    papel: "dip",
    silk: "SW_LANG",
    rotuloKey: "placaIdioma",
    x: 1,
    y: 6.2,
    w: 4.4,
    h: 2.6,
  },
  {
    id: "led",
    papel: "led",
    silk: "PWR_LED",
    rotuloKey: "placaTema",
    x: 1,
    y: 9.8,
    w: 4.4,
    h: 2.4,
  },
  {
    id: "jumper",
    papel: "jumper",
    silk: "J_CLASSIC",
    rotuloKey: "placaClassico",
    destino: "/",
    x: 19.4,
    y: 21,
    w: 9.8,
    h: 2,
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
  { id: "pcie", silk: "PCIE_BUS", de: "cpu", deLado: "baixo", deDesvio: -1.5, para: "pcie", paraLado: "topo", paraDesvio: -1, estilo: "vhv", faixas: 2 },
  { id: "dmi", silk: "DMI", de: "cpu", deLado: "dir", deDesvio: 2, para: "armazenamento", paraLado: "topo", estilo: "vh" },
  { id: "pwr", silk: "VCORE", de: "cpu", deLado: "topo", para: "vrm", paraLado: "baixo", estilo: "hv", faixas: 3 },
  { id: "clk", silk: "CLK", de: "cpu", deLado: "baixo", deDesvio: 3, para: "clock", paraLado: "topo", estilo: "vh" },
  { id: "iobus", silk: "IO_BUS", de: "io", deLado: "dir", para: "cpu", paraLado: "esq", paraDesvio: -2.5, estilo: "vh", faixas: 2 },
  { id: "sw", silk: "SW", de: "dip", deLado: "dir", para: "cpu", paraLado: "esq", estilo: "vh" },
  { id: "pwrsw", silk: "PWR_SW", de: "led", deLado: "dir", para: "cpu", paraLado: "esq", paraDesvio: 2, estilo: "vh" },
  { id: "v12", silk: "+12V", de: "forca", deLado: "esq", para: "vrm", paraLado: "dir", estilo: "vh", faixas: 2 },
]
