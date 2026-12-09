import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import PlacaMae from "@/components/placa/placa-mae"
import ListaDePartes from "@/components/placa/lista-de-partes"
import TituloDaPlaca from "@/components/placa/titulo"
import { getApplePlaylist } from "@/lib/apple-music"
import { getGithubData } from "@/lib/github"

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
  const [github, playlist] = await Promise.all([getGithubData(), getApplePlaylist()])
  const dados = { github, playlist }

  return (
    <main className="min-h-screen bg-areia-50 px-4 py-8 dark:bg-navy-900 md:px-8">
      <div className="mx-auto max-w-[1150px]">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 transition-colors hover:text-amber-700 dark:text-slate-400 dark:hover:text-amber-200"
        >
          <ArrowLeft className="h-4 w-4" />
          Vinicius Rossado
        </Link>

        <TituloDaPlaca />

        {/* Placa no desktop, lista no celular. A troca e CSS e nao deteccao de
            viewport em JS: o site e `output: 'export'`, e medir a janela na
            renderizacao daria divergencia de hidratacao. */}
        <div className="mt-6 hidden justify-center lg:flex">
          <PlacaMae dados={dados} />
        </div>
        <div className="mt-8 lg:hidden">
          <ListaDePartes dados={dados} />
        </div>
      </div>
    </main>
  )
}
