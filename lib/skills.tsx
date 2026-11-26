import type React from "react"
import { Boxes, Cloud, Code, Database, Layers, Network, Smartphone, Workflow } from "lucide-react"
import { anosDeExperiencia, anosDesde, EMPRESA_ATUAL } from "@/lib/career"

/**
 * As tecnologias que a secao de Skills mostra.
 *
 * Extensao .tsx e nao .ts, ao contrario de lib/projetos.ts: este modulo
 * carrega JSX (o icone de cada skill), e .ts nao aceita JSX.
 *
 * Mora aqui, e nao dentro do componente, porque components/skills.tsx estava
 * com 546 linhas — acima do teto de 500 antes desta mudanca. Separar dado de
 * apresentacao e o que lib/career.ts, lib/projetos.ts e lib/terminal-snippets.ts
 * ja fazem neste repo.
 *
 * `year` e DURACAO em anos, nao o ano de inicio.
 *
 * `fim` e o ano em que parei de usar. Sem ele a skill e atual e a duracao
 * acompanha `yearsOfExperience`, crescendo sozinha. COM ele a duracao vira
 * literal e congela — porque uma skill que eu abandonei nao continua
 * acumulando tempo, e era exatamente isso que acontecia: o Angular marcava os
 * mesmos 9 anos do C#, somando um ano a cada janeiro desde que parei.
 */
export interface Skill {
  nameKey: string
  year: number
  /** Ano em que parei de usar. Ausente = atual. */
  fim?: number
  icon: React.ReactNode
  categoryKey: string
  descriptionKey: string
  /**
   * O nome EXATO da linguagem como a API do GitHub a reporta, quando faz
   * sentido cruzar esta skill com repositorios. Ausente = a skill nao tem
   * linguagem propria no GitHub (um banco, uma pratica, uma ferramenta).
   *
   * Angular, Ionic e StencilJS ficam de fora de proposito: os repos deles sao
   * "TypeScript", entao mapea-los faria as tres mostrarem exatamente a mesma
   * lista que TypeScript ja mostra, como se fossem repositorios distintos.
   */
  github?: string
}

const yearsOfExperience = anosDeExperiencia()

export const skills: Skill[] = [
  {
    nameKey: "skillCSharpName",
    github: "C#",
    year: yearsOfExperience,
    icon: <Code className="w-6 h-6" />,
    categoryKey: "skillCSharpCategory",
    descriptionKey: "skillCSharpDescription",
  },
  {
    nameKey: "skillFSharpName",
    github: "F#",
    // Comecou junto com a LEGO; o numero se mantem sozinho.
    // Sem arredondar de novo: anosDesde ja devolve meses inteiros / 12.
    year: anosDesde(EMPRESA_ATUAL.inicio),
    icon: <Code className="w-6 h-6" />,
    categoryKey: "skillFSharpCategory",
    descriptionKey: "skillFSharpDescription",
  },
  {
    nameKey: "skillGoName",
    github: "Go",
    year: yearsOfExperience - 5,
    icon: <Code className="w-6 h-6" />,
    categoryKey: "skillGoCategory",
    descriptionKey: "skillGoDescription",
  },
  {
    nameKey: "skillTypeScriptName",
    github: "TypeScript",
    year: yearsOfExperience,
    icon: <Code className="w-6 h-6" />,
    categoryKey: "skillTypeScriptCategory",
    descriptionKey: "skillTypeScriptDescription",
  },
  {
    nameKey: "skillAngularName",
    /* 2017-2023. Numero fixo e nao derivado: a skill terminou, entao a
       duracao parou. Com `yearsOfExperience` aqui o Angular ganhava um ano
       todo janeiro depois de eu ja ter parado de usar. */
    year: 6,
    fim: 2023,
    icon: <Layers className="w-6 h-6" />,
    categoryKey: "skillAngularCategory",
    descriptionKey: "skillAngularDescription",
  },
  {
    nameKey: "skillIonicName",
    /* 2022-2026. */
    year: 4,
    fim: 2026,
    icon: <Smartphone className="w-6 h-6" />,
    categoryKey: "skillIonicCategory",
    descriptionKey: "skillIonicDescription",
  },
  {
    nameKey: "skillSwiftUIName",
    github: "Swift",
    year: yearsOfExperience - 7.5,
    icon: <Smartphone className="w-6 h-6" />,
    categoryKey: "skillSwiftUICategory",
    descriptionKey: "skillSwiftUIDescription",
  },
  {
    nameKey: "skillStencilJSName",
    /* 2022-2026. Era o stack do dia a dia na Riverty. */
    year: 4,
    fim: 2026,
    icon: <Layers className="w-6 h-6" />,
    categoryKey: "skillStencilJSCategory",
    descriptionKey: "skillStencilJSDescription",
  },
  {
    nameKey: "skillMongoDBName",
    /* 2022-2026. */
    year: 4,
    fim: 2026,
    icon: <Database className="w-6 h-6" />,
    categoryKey: "skillMongoDBCategory",
    descriptionKey: "skillMongoDBDescription",
  },
  {
    nameKey: "skillSQLServerName",
    /* 2019-2026. */
    year: 7,
    fim: 2026,
    icon: <Database className="w-6 h-6" />,
    categoryKey: "skillSQLServerCategory",
    descriptionKey: "skillSQLServerDescription",
  },
  {
    nameKey: "skillOracleName",
    /* 2020-2026. */
    year: 3,
    fim: 2026,
    icon: <Database className="w-6 h-6" />,
    categoryKey: "skillOracleCategory",
    descriptionKey: "skillOracleDescription",
  },
  {
    nameKey: "skillDockerName",
    year: yearsOfExperience - 4,
    icon: <Cloud className="w-6 h-6" />,
    categoryKey: "skillDockerCategory",
    descriptionKey: "skillDockerDescription",
  },
  {
    nameKey: "skillKubernetesName",
    year: yearsOfExperience - 7,
    icon: <Cloud className="w-6 h-6" />,
    categoryKey: "skillKubernetesCategory",
    descriptionKey: "skillKubernetesDescription",
  },
  {
    nameKey: "skillBicepName",
    github: "Bicep",
    year: yearsOfExperience - 7.5,
    icon: <Cloud className="w-6 h-6" />,
    categoryKey: "skillBicepCategory",
    descriptionKey: "skillBicepDescription",
  },
  {
    nameKey: "skillTerraformName",
    year: yearsOfExperience - 6,
    icon: <Cloud className="w-6 h-6" />,
    categoryKey: "skillTerraformCategory",
    descriptionKey: "skillTerraformDescription",
  },
  /*
    As quatro abaixo comecaram junto com a LEGO, entao a duracao sai de
    `anosDesde(EMPRESA_ATUAL.inicio)` como o F# — o numero se mantem sozinho em
    vez de virar um "1 mes" mentiroso daqui a um ano. Hoje sao meses, e e isso
    que devem mostrar: sao novas, e dizer o contrario seria inventar senioridade.
  */
  {
    nameKey: "skillPulsarName",
    year: anosDesde(EMPRESA_ATUAL.inicio),
    icon: <Workflow className="w-6 h-6" />,
    categoryKey: "skillPulsarCategory",
    descriptionKey: "skillPulsarDescription",
  },
  {
    nameKey: "skillEventSourcingName",
    year: anosDesde(EMPRESA_ATUAL.inicio),
    icon: <Layers className="w-6 h-6" />,
    categoryKey: "skillEventSourcingCategory",
    descriptionKey: "skillEventSourcingDescription",
  },
  {
    nameKey: "skillRdfSparqlName",
    year: anosDesde(EMPRESA_ATUAL.inicio),
    icon: <Network className="w-6 h-6" />,
    categoryKey: "skillRdfSparqlCategory",
    descriptionKey: "skillRdfSparqlDescription",
  },
  {
    nameKey: "skillOntologyName",
    year: anosDesde(EMPRESA_ATUAL.inicio),
    icon: <Boxes className="w-6 h-6" />,
    categoryKey: "skillOntologyCategory",
    descriptionKey: "skillOntologyDescription",
  },
]

/**
 * As linguagens que o build precisa trazer do GitHub — DERIVADA das skills
 * acima, nao escrita a mao.
 *
 * Havia duas listas: esta (em lib/github.ts, decidindo quais repos sao
 * enviados ao navegador) e um `skillToGithubLanguage` dentro de
 * components/skills.tsx (decidindo qual skill filtra por qual linguagem).
 * As duas precisavam concordar e nao concordavam: o F# estava fora das duas,
 * entao a skill de F# nunca achava o repositorio BookingDotStudy, que existe.
 * Uma unica fonte remove a possibilidade de divergirem de novo.
 */
export const LINGUAGENS_GITHUB: string[] = [
  ...new Set(skills.map((s) => s.github).filter((l): l is string => Boolean(l))),
]
