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
    /*
      A superficie onde a placa esta, e nao so um fundo.

      A placa tem proporcao fixa (34:19) e a altura e o limite, entao em tela
      muito larga — uma ultrawide de 3.6:1 — sobra margem dos dois lados por
      geometria, nao por bug. Fundo chapado faz essa sobra parecer vazio; uma
      vinheta radial faz a mesma sobra parecer bancada, com a placa iluminada no
      centro. (Sem `ellipse at center` escrito: o parser do Tailwind descarta
      essa parte, e ela ja e o default do `radial-gradient` — deixar escrito
      seria o codigo dizendo algo que o CSS gerado nao diz.) O problema continua sendo o mesmo; o que muda e a sobra ser lida
      como enquadramento.
    */
    <main className="bg-areia-100 bg-[radial-gradient(theme(colors.areia.50)_0%,theme(colors.areia.100)_55%,theme(colors.areia.200)_100%)] dark:bg-navy-950 dark:bg-[radial-gradient(theme(colors.navy.900)_0%,theme(colors.navy.950)_55%,#03070f_100%)] lg:h-svh lg:overflow-hidden">
      <Vista dados={{ github, playlist, posts }} />
    </main>
  )
}
