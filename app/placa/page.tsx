import type { Metadata } from "next"
import Vista from "@/components/placa/vista"
import { getApplePlaylist } from "@/lib/apple-music"
import { getGithubData } from "@/lib/github"
import { getMediumPosts } from "@/lib/medium"

export const metadata: Metadata = {
  title: "Placa-mãe — Vinicius Rossado",
  description:
    "O portfolio desenhado como uma placa-mãe: a CPU sou eu, e cada componente leva a uma seção.",
}

/**
 * A segunda vista do portfolio. A primeira (`/`) continua intacta.
 *
 * Rota propria e nao a home, de proposito: a home funciona, esta indexada e tem
 * a ordem de leitura que quem abre um portfolio espera. Esta vista e um indice
 * espacial da MESMA pagina — todo componente aponta para uma ancora de `/`, e
 * nenhum texto e reescrito aqui. Se um dia ela provar que se sustenta sozinha,
 * promover e uma linha em `app/page.tsx`.
 *
 * Server Component: as duas leituras externas acontecem no build, igual a home,
 * e sao as mesmas funcoes — nao ha segunda fonte de verdade para os numeros.
 */
export default async function Placa() {
  const [github, playlist, posts] = await Promise.all([
    getGithubData(),
    getApplePlaylist(),
    getMediumPosts(),
  ])

  return (
    <main className="bg-areia-50 dark:bg-navy-950 lg:h-svh lg:overflow-hidden">
      <Vista dados={{ github, playlist, posts }} />
    </main>
  )
}
