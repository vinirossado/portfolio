/**
 * As passagens que a secao /experience e o painel da placa mostram.
 *
 * Mora aqui, e nao dentro do componente, pelo mesmo motivo de lib/projetos.ts
 * e lib/skills.tsx: o dado passou a ter DOIS consumidores — a secao da home e
 * `components/placa/paineis/trajetoria.tsx` — e dado com dois leitores dentro
 * de um deles e so uma copia esperando para divergir.
 *
 * Os anos em numero vivem em `lib/career.ts` (`TRAJETORIA`), porque o
 * `periodKey` daqui e string traduzida e nao se mede. Os dois descrevem a
 * mesma carreira de angulos diferentes: este, o que se le; aquele, o que se
 * desenha.
 */
export type Experiencia = {
  id: number
  titleKey: string
  companyKey: string
  companyUrlKey?: string
  locationKey: string
  periodKey: string
  descriptionKey: string
  responsibilityKeys: string[]
  featured?: boolean
  current?: boolean
  technologies: string[]
}

export const experiences: Experiencia[] = [
  {
    id: 0,
    titleKey: "exp0Title",
    companyKey: "exp0Company",
    companyUrlKey: "exp0CompanyUrl",
    locationKey: "exp0Location",
    periodKey: "exp0Period",
    descriptionKey: "exp0Description",
    responsibilityKeys: ["exp0Resp1", "exp0Resp2", "exp0Resp3", "exp0Resp4"],
    featured: true,
    current: true,
    technologies: ["F#", "C#", "Event Sourcing", "RDF/SPARQL", "Apache Pulsar", "Postgres", "Docker"],
  },
  {
    id: 1,
    titleKey: "exp1Title",
    companyKey: "exp1Company",
    companyUrlKey: "exp1CompanyUrl",
    locationKey: "exp1Location",
    periodKey: "exp1Period",
    descriptionKey: "exp1Description",
    responsibilityKeys: ["exp1Resp1", "exp1Resp2", "exp1Resp3", "exp1Resp4"],
    featured: true,
    technologies: ["C#", ".Net", "TypeScript", "Ionic", "StencilJS", "Azure"],
  },
  {
    id: 2,
    titleKey: "exp2Title",
    companyKey: "exp2Company",
    companyUrlKey: "exp2CompanyUrl",
    locationKey: "exp2Location",
    periodKey: "exp2Period",
    descriptionKey: "exp2Description",
    responsibilityKeys: ["exp2Resp1", "exp2Resp2", "exp2Resp3", "exp2Resp4"],
    technologies: ["C#", ".Net", "TypeScript", "Ionic", "StencilJS", "Azure"],
  },
  {
    id: 3,
    titleKey: "exp3Title",
    companyKey: "exp3Company",
    locationKey: "exp3Location",
    periodKey: "exp3Period",
    descriptionKey: "exp3Description",
    responsibilityKeys: ["exp3Resp1", "exp3Resp2", "exp3Resp3", "exp3Resp4"],
    technologies: ["C#", ".NET", "Angular", "React Native", "Oracle", "SQL Server", "MongoDB"],
  },
  {
    id: 4,
    titleKey: "exp4Title",
    companyKey: "exp4Company",
    locationKey: "exp4Location",
    periodKey: "exp4Period",
    descriptionKey: "exp4Description",
    responsibilityKeys: ["exp4Resp1", "exp4Resp2", "exp4Resp3", "exp4Resp4"],
    technologies: ["C#", "Elixir", ".NET", "Angular", "Flutter", "SQL Server", "MongoDB"],
  },
  {
    id: 5,
    titleKey: "exp5Title",
    companyKey: "exp5Company",
    locationKey: "exp5Location",
    periodKey: "exp5Period",
    descriptionKey: "exp5Description",
    responsibilityKeys: ["exp5Resp1", "exp5Resp2", "exp5Resp3"],
    technologies: ["C#", ".NET", "Angular", "SQL Server"],
  },
  {
    id: 6,
    titleKey: "exp6Title",
    companyKey: "exp6Company",
    locationKey: "exp6Location",
    periodKey: "exp6Period",
    descriptionKey: "exp6Description",
    responsibilityKeys: ["exp6Resp1", "exp6Resp2", "exp6Resp3"],
    technologies: ["C#", ".NET", "Angular", "Xamarin", "SQL Server"],
  },
  {
    id: 7,
    titleKey: "exp7Title",
    companyKey: "exp7Company",
    locationKey: "exp7Location",
    periodKey: "exp7Period",
    descriptionKey: "exp7Description",
    responsibilityKeys: ["exp7Resp1", "exp7Resp2", "exp7Resp3"],
    technologies: ["Ruby", "Ruby on Rails", "Angular", "SQL Server"],
  },
]
