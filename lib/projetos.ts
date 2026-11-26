/**
 * Os projetos que a secao /projects mostra.
 *
 * Mora aqui, e nao dentro do componente, porque `components/projects.tsx`
 * passou do teto de 500 linhas quando o tipo explicito abaixo entrou. Separar
 * dado de apresentacao e o que lib/career.ts e lib/terminal-snippets.ts ja
 * fazem neste repo — a divisao e a mesma, nao uma invencao para baixar o
 * numero.
 */

/*
  O tipo e explicito por causa de `demoVideo`: nenhum dos 9 projetos preenche
  esse campo hoje (ele existe so comentado no travelapp), mas o JSX le
  `project.demoVideo` em dois lugares. Sem a anotacao, o TypeScript infere a
  uniao dos objetos que existem — onde a chave nao esta — e as duas leituras
  viram `error TS2339`. Era o que `typescript.ignoreBuildErrors: true` na
  config do Next escondia; com a flag fora, o tipo tem de ser dito.

  Obrigatorios sao os 8 que os 9 projetos tem. Opcionais sao os que variam, com
  a contagem medida: screenshots 2/9, githubUrl 8/9, cmd 3/9, demoGif 1/9,
  liveDemo 1/9, demoVideo 0/9. Todos ja estao protegidos por guarda no JSX.
*/
export type Projeto = {
  id: string
  kind: "ios" | "terminal" | "web"
  titleKey: string
  descriptionKey: string
  image: string
  tags: string[]
  featureKeys: string[]
  liveUrl: string
  screenshots?: string[]
  githubUrl?: string
  /* Uma linha do terminal por item — e o que ProjectPreview espera
     (components/project-frames.tsx:187). */
  cmd?: string[]
  demoGif?: string
  demoVideo?: string
  liveDemo?: string
}

export const projects: Projeto[] = [
  {
    id: "travelapp",
    kind: "ios" as const,
    titleKey: "projectTravelAppTitle",
    descriptionKey: "projectTravelAppDescription",
    image: "/projects/TripDetails.webp",
    // demoGif: "", // Add a working GIF URL when available
    // demoVideo: "https://www.youtube.com/watch?v=LXb3EKWsInQ", // Travel app demo
    // liveDemo: "https://apps.apple.com/app/travel-planner/example", // Uncomment when app is on the store
    screenshots: ["/projects/TripDetails.webp", "/projects/TripView.webp"],
    tags: [
      "Swift",
      "SwiftUI",
      "Alamofire",
      "iOS",
      "Swift Data",
      ".Net",
      "PostgreSQL",
    ],
    liveUrl: "https://tripfinity.eu",
    // githubUrl: "https://github.com/vinirossado/travel-app",
    featureKeys: [
      "projectTravelAppFeature1",
      "projectTravelAppFeature2",
      "projectTravelAppFeature3",
      "projectTravelAppFeature4",
      "projectTravelAppFeature5",
    ],
  },
  {
    id: "identitykit",
    kind: "ios" as const,
    titleKey: "projectIdentityKitTitle",
    descriptionKey: "projectIdentityKitDescription",
    image: "/projects/identitykit-demo.webp",
    screenshots: [
      "/projects/identitykit-demo.webp",
      "/projects/01_intro_light.webp",
      "/projects/02_intro_dark.webp",
      "/projects/03_document_capture.webp",
      "/projects/04_liveness_check.webp",
      "/projects/05_review.webp",
      "/projects/06_review_dark.webp",
    ],
    tags: [
      "Swift",
      "UIKit",
      "AVFoundation",
      "Vision",
      "SPM",
      "XCTest",
      "Fastlane",
    ],
    liveUrl: "https://vinirossado.github.io/Swift-KYC/documentation/identitykitcore",
    githubUrl: "https://github.com/vinirossado/Swift-KYC",
    featureKeys: [
      "projectIdentityKitFeature1",
      "projectIdentityKitFeature2",
      "projectIdentityKitFeature3",
      "projectIdentityKitFeature4",
      "projectIdentityKitFeature5",
    ],
  },
  {
    id: "sparktracker",
    kind: "ios" as const,
    titleKey: "projectSparkTrackerTitle",
    descriptionKey: "projectSparkTrackerDescription",
    image: "/SparkTracker.webp",
    demoGif: "/SparkTracker.webp", // SparkTracker project demo GIF
    tags: [
      "Swift",
      "SwiftUI",
      "iOS",
      "iPad",
      "Alamofire",
      "Swift Data",
      ".Net",
      "PostgreSQL",
    ],
    liveUrl: "#",
    githubUrl: "https://github.com/vinirossado/spark-tracker",
    featureKeys: [
      "projectSparkTrackerFeature1",
      "projectSparkTrackerFeature2",
      "projectSparkTrackerFeature3",
      "projectSparkTrackerFeature4",
      "projectSparkTrackerFeature5",
    ],
  },
  {
    id: "cookbookpro",
    kind: "ios" as const,
    titleKey: "projectCookbookProTitle",
    descriptionKey: "projectCookbookProDescription",
    image: "/placeholder.svg?height=600&width=800",
    tags: [
      "Swift",
      "SwiftUI",
      "Alamofire",
      "iOS",
      "Swift Data",
      ".Net",
      "PostgreSQL",
    ],
    liveUrl: "#",
    githubUrl: "https://github.com/vinirossado/cookbook-pro",
    featureKeys: [
      "projectCookbookProFeature1",
      "projectCookbookProFeature2",
      "projectCookbookProFeature3",
      "projectCookbookProFeature4",
      "projectCookbookProFeature5",
      "projectCookbookProFeature6",
    ],
  },
  {
    id: "urlshortener",
    kind: "terminal" as const,
    cmd: [
      "$ curl -X POST api/shorten \\",
      "    -d '{\"url\":\"https://...\"}'",
      "",
      "{ \"short\": \"/aX9k2\" }",
      "",
      "$ _",
    ],
    titleKey: "projectUrlShortenerTitle",
    descriptionKey: "projectUrlShortenerDescription",
    image: "/placeholder.svg?height=600&width=800",
    tags: ["C#", ".Net", "CosmosDB", "Azure", "Bicep", "PostgreSQL"],
    liveUrl: "#",
    githubUrl: "https://github.com/vinirossado/URL-Shortener",
    featureKeys: [
      "projectUrlShortenerFeature1",
      "projectUrlShortenerFeature2",
      "projectUrlShortenerFeature3",
      "projectUrlShortenerFeature4",
    ],
  },
  {
    id: "gcli",
    kind: "terminal" as const,
    cmd: [
      "$ gcli new my-api --db postgres",
      "",
      "✓ scaffold criado",
      "✓ docker-compose.yml",
      "✓ migrations/",
      "",
      "$ _",
    ],
    titleKey: "projectGcliTitle",
    descriptionKey: "projectGcliDescription",
    image: "/placeholder.svg?height=600&width=800",
    liveDemo: "https://github.com/vinirossado/gcli#installation", // Installation guide
    tags: ["Golang", "PostgreSQL", "Mustache", "Cobra", "Gorm", "Docker"],
    liveUrl: "#",
    githubUrl: "https://github.com/vinirossado/gcli",
    featureKeys: [
      "projectGcliFeature1",
      "projectGcliFeature2",
      "projectGcliFeature3",
      "projectGcliFeature4",
      "projectGcliFeature5",
    ],
  },
  {
    id: "mtgcardinventory",
    kind: "ios" as const,
    titleKey: "projectMtgCardInventoryTitle",
    descriptionKey: "projectMtgCardInventoryDescription",
    image: "/placeholder.svg?height=600&width=800",
    tags: ["SwiftUI", "Swift", "PostgreSQL", ".Net"],
    liveUrl: "#",
    githubUrl: "https://github.com/vinirossado/MTG-Card-Inventory",
    featureKeys: [
      "projectMtgCardInventoryFeature1",
      "projectMtgCardInventoryFeature2",
      "projectMtgCardInventoryFeature3",
    ],
  },
  {
    id: "gcliadvancedtemplate",
    kind: "terminal" as const,
    cmd: [
      "$ gcli init --template advanced",
      "",
      "✓ Gorm + Zap + Swagger",
      "✓ JWT middleware",
      "✓ Dockerfile multi-stage",
      "",
      "$ _",
    ],
    titleKey: "projectGcliAdvancedTemplateTitle",
    descriptionKey: "projectGcliAdvancedTemplateDescription",
    image: "/placeholder.svg?height=600&width=800",
    tags: ["Go", "Gorm", "Zap", "Swagger", "JWT", "Docker"],
    liveUrl: "#",
    githubUrl: "https://github.com/vinirossado/gcli-advanced-template",
    featureKeys: [
      "projectGcliAdvancedTemplateFeature1",
      "projectGcliAdvancedTemplateFeature2",
      "projectGcliAdvancedTemplateFeature3",
      "projectGcliAdvancedTemplateFeature4",
    ],
  },
  {
    id: "portfoliowebsite",
    kind: "web" as const,
    titleKey: "projectPortfolioWebsiteTitle",
    descriptionKey: "projectPortfolioWebsiteDescription",
    image: "/placeholder.svg?height=600&width=800",
    tags: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Framer Motion"],
    liveUrl: "https://vinirossado.dev",
    githubUrl: "https://github.com/vinirossado/melhorzin",
    featureKeys: [
      "projectPortfolioWebsiteFeature1",
      "projectPortfolioWebsiteFeature2",
      "projectPortfolioWebsiteFeature3",
      "projectPortfolioWebsiteFeature4",
    ],
  },
];
