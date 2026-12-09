"use client"

import { useEffect, useRef } from "react"
import { X } from "lucide-react"

import About from "@/components/about"
import Experience from "@/components/experience"
import GithubStats from "@/components/github-stats"
import { useLanguage } from "@/components/language-provider"
import Now from "@/components/now"
import type { DadosDaPlaca } from "@/components/placa/corpos"
import Projects from "@/components/projects"
import Skills from "@/components/skills"
import PainelSkills from "@/components/placa/painel-skills"
import { PECAS, type Secao } from "@/lib/placa"

/**
 * A secao aberta SOBRE a placa.
 *
 * Em painel e nao em navegacao, e e a diferenca entre "a placa e uma pagina do
 * site" e "o site e uma placa". Clicar num componente nao pode te tirar da
 * placa: ela e o lugar onde voce esta.
 *
 * O conteudo sao os MESMOS componentes que a home monta — `About`, `Skills`,
 * `Projects`... — e nao copias. Nenhum texto desta vista existe duas vezes, e
 * nenhuma traducao precisa ser mantida em dois lugares.
 */

/**
 * A peca que abriu o painel — e com ela a serigrafia e o rotulo.
 *
 * Lido de `PECAS` e nao de uma tabela propria: um teste ja garante que cada
 * secao aparece em exatamente uma peca, entao duplicar o mapa aqui so criaria
 * um segundo lugar para o rotulo discordar do que esta impresso na placa.
 */
const pecaDaSecao = (secao: Secao) => PECAS.find((p) => p.secao === secao)

/**
 * As secoes que ja tem layout proprio de placa. So elas levam o titulo no
 * cabecalho do painel.
 *
 * As outras ainda sao a secao da home, e a secao da home traz o PROPRIO
 * titulo grande no meio — o cabecalho repetiria "Recent Projects" dois
 * centimetros acima de "Recent Projects". Enquanto nao forem refeitas, o
 * cabecalho mostra so a serigrafia, que e identificacao e nao titulo.
 */
const COM_LAYOUT_PROPRIO: Partial<Record<Secao, true>> = { skills: true }

export default function Painel({
  secao,
  dados,
  aoFechar,
}: {
  secao: Secao
  dados: DadosDaPlaca
  aoFechar: () => void
}) {
  const { t } = useLanguage()
  const botaoFechar = useRef<HTMLButtonElement>(null)
  const peca = pecaDaSecao(secao)
  const titulo = t(peca?.rotuloKey ?? secao)

  useEffect(() => {
    botaoFechar.current?.focus()

    const aoTeclar = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") aoFechar()
    }
    document.addEventListener("keydown", aoTeclar)

    /* A placa atras nao rola enquanto o painel esta aberto. */
    const overflowAnterior = document.body.style.overflow
    document.body.style.overflow = "hidden"

    return () => {
      document.removeEventListener("keydown", aoTeclar)
      document.body.style.overflow = overflowAnterior
    }
  }, [aoFechar])

  const conteudo: Record<Secao, React.ReactNode> = {
    about: <About />,
    /* Skills tem layout proprio aqui: o grid de 19 cards da home chegava
       dentro do painel como outro site. Ver painel-skills.tsx. */
    skills: <PainelSkills repos={dados.github.lista} />,
    projects: <Projects />,
    experience: <Experience />,
    github: <GithubStats dados={dados.github} />,
    now: <Now posts={dados.posts} playlist={dados.playlist} />,
  }

  return (
    <div
      className="fixed inset-0 z-50 flex animate-in justify-center bg-navy-950/60 fade-in-0 backdrop-blur-sm duration-200 sm:p-6 lg:p-10"
      onClick={aoFechar}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        onClick={(evento) => evento.stopPropagation()}
        className="relative flex w-full max-w-5xl animate-in flex-col overflow-hidden bg-areia-50 shadow-2xl zoom-in-95 duration-200 dark:bg-navy-900 sm:rounded-2xl"
      >
        {/* Cabecalho de datasheet: a serigrafia da peca em cima, o nome
            embaixo — e a mesma identificacao que esta impressa na placa, para
            o painel nao parecer ter vindo de outro lugar. */}
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-amber-700/20 bg-areia-100/80 px-5 py-3 dark:border-amber-200/15 dark:bg-navy-800/80 sm:px-8">
          <div className="min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-amber-700/70 dark:text-amber-200/55">
              {peca?.silk ?? "VR-MB"}
            </p>
            {COM_LAYOUT_PROPRIO[secao] && (
              <p className="truncate text-base font-semibold text-slate-800 dark:text-white">{titulo}</p>
            )}
          </div>
          <button
            ref={botaoFechar}
            type="button"
            onClick={aoFechar}
            aria-label={t("closeModal")}
            className="rounded-full p-1.5 text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:text-slate-300 dark:hover:bg-navy-700 dark:hover:text-white"
          >
            <X size={18} />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{conteudo[secao]}</div>
      </div>
    </div>
  )
}
