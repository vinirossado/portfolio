"use client"

import { useEffect, useRef } from "react"
import { X } from "lucide-react"

import { useLanguage } from "@/components/language-provider"
import type { DadosDaPlaca } from "@/components/placa/corpos"
import PainelAgora from "@/components/placa/paineis/agora"
import PainelCodigo from "@/components/placa/paineis/codigo"
import PainelGithub from "@/components/placa/paineis/github"
import PainelProjetos from "@/components/placa/paineis/projetos"
import PainelSkills from "@/components/placa/paineis/skills"
import PainelSobre from "@/components/placa/paineis/sobre"
import PainelTrajetoria from "@/components/placa/paineis/trajetoria"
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

  /*
    Cada secao tem layout proprio aqui, e nenhuma reaproveita o componente da
    home. As duas descrevem a mesma coisa em formatos diferentes de proposito:
    a home e uma PAGINA (titulo grande, cards generosos, uma ideia por tela), o
    painel e um DATASHEET (identificacao, blocos com regua, tabela). O texto e
    o dado sao os mesmos arquivos; so a forma muda.
  */
  const conteudo: Record<Secao, React.ReactNode> = {
    about: <PainelSobre />,
    skills: <PainelSkills repos={dados.github.lista} />,
    projects: <PainelProjetos />,
    experience: <PainelTrajetoria />,
    github: <PainelGithub dados={dados.github} />,
    now: <PainelAgora posts={dados.posts} playlist={dados.playlist} />,
    codigo: <PainelCodigo />,
  }

  return (
    <div
      /* `items-stretch` no celular e `items-center` acima dele: na tela pequena o
         painel ocupa tudo, na grande ele encolhe para o tamanho do conteudo em
         vez de esticar e deixar meia tela vazia embaixo. */
      className="fixed inset-0 z-50 flex animate-in items-stretch justify-center bg-navy-950/60 fade-in-0 backdrop-blur-sm duration-200 sm:items-center sm:p-6 lg:p-10"
      onClick={aoFechar}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        onClick={(evento) => evento.stopPropagation()}
        className="relative flex max-h-full w-full max-w-5xl animate-in flex-col overflow-hidden bg-areia-50 shadow-2xl zoom-in-95 duration-200 dark:bg-navy-900 sm:rounded-2xl"
      >
        {/* Cabecalho de datasheet: a serigrafia da peca em cima, o nome
            embaixo — e a mesma identificacao que esta impressa na placa, para
            o painel nao parecer ter vindo de outro lugar. */}
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-amber-700/20 bg-areia-100/80 px-5 py-3 dark:border-amber-200/15 dark:bg-navy-800/80 sm:px-8">
          <div className="min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-amber-700/70 dark:text-amber-200/55">
              {peca?.silk ?? "VR-MB"}
            </p>
            <p className="truncate text-base font-semibold text-slate-800 dark:text-white">{titulo}</p>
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

        <div className="rolagem-fina min-h-0 flex-1 overflow-y-auto overscroll-contain">{conteudo[secao]}</div>
      </div>
    </div>
  )
}
