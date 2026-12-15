"use client"

import Link from "next/link"
import { ArrowUpRight, ChevronRight } from "lucide-react"
import type { ReactNode } from "react"

import { useLanguage } from "@/components/language-provider"
import { useTheme } from "@/components/theme-provider"
import type { DadosDaPlaca } from "@/components/placa/corpos"
import { anosDeExperiencia, CIDADE, EMPRESA_ATUAL } from "@/lib/career"
import { PECAS, type Peca, type Secao } from "@/lib/placa"
import { projects } from "@/lib/projetos"
import { skills } from "@/lib/skills"

/**
 * A placa no celular: a mesma lista de pecas, empilhada.
 *
 * Nao e a placa encolhida, e isso e a decisao e nao uma limitacao. Um canvas de
 * 30x24 unidades em 390px de largura nao vira uma placa pequena, vira uma placa
 * ilegivel — e pan/zoom transforma um menu em exercicio. O que sobrevive da
 * identidade e o que importa: a serigrafia, o nome do componente e o numero.
 *
 * Os tamanhos aqui sao os do Tailwind, em px, e NAO em `cqw` como nos corpos da
 * placa. `cqw` sem um container de consulta por cima resolve contra a viewport:
 * `text-[0.68cqw]` daria 2.6px num celular. A lista tem de ter tipografia
 * propria, nao a da placa.
 */

const IDIOMAS = [
  { codigo: "pt", silk: "PT", nomeKey: "Portuguese" },
  { codigo: "en", silk: "EN", nomeKey: "English" },
  { codigo: "ru", silk: "RU", nomeKey: "Russian" },
  { codigo: "et", silk: "ET", nomeKey: "Estonian" },
] as const

/**
 * Uma linha da lista que NAO leva a uma secao: o controle mora dentro dela.
 *
 * `aoClicar` existe porque a linha do tema parecia tocavel e nao era — so o
 * botao pequeno da direita respondia, e num celular o alvo obvio e a linha
 * inteira. Quando a linha tem UM destino (tema), ela inteira vira o botao;
 * quando tem varios (idioma, portas de I/O), ela continua sendo moldura e os
 * alvos sao os controles.
 */
function Celula({
  peca,
  resumo,
  acao,
  aoClicar,
  pressionado,
}: {
  peca: Peca
  resumo: string
  acao: ReactNode
  aoClicar?: () => void
  pressionado?: boolean
}) {
  const classe =
    "flex w-full items-center gap-3 border-b border-amber-700/15 px-4 py-3 text-left last:border-b-0 dark:border-amber-200/10"

  if (aoClicar) {
    return (
      <button type="button" onClick={aoClicar} aria-pressed={pressionado} className={`${classe} active:bg-amber-100/40 dark:active:bg-navy-800`}>
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-amber-700/70 dark:text-amber-200/50">
            {peca.silk}
          </p>
          <p className="truncate text-sm font-semibold text-slate-800 dark:text-white">{resumo}</p>
        </div>
        {acao}
      </button>
    )
  }

  return (
    <div className={classe}>
      <div className="min-w-0 flex-1">
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-amber-700/70 dark:text-amber-200/50">
          {peca.silk}
        </p>
        <p className="truncate text-sm font-semibold text-slate-800 dark:text-white">{resumo}</p>
      </div>
      {acao}
    </div>
  )
}

export default function ListaDePartes({
  dados,
  aoAbrir,
}: {
  dados: DadosDaPlaca
  aoAbrir: (secao: Secao) => void
}) {
  const { language, setLanguage, t } = useLanguage()
  const { theme, setTheme } = useTheme()
  const escuro = theme !== "light"

  /* Uma linha por papel. O numero mostrado e o mesmo que a peca mostra na
     placa — se os dois divergirem, e porque alguem mudou um e esqueceu o
     outro. */
  const detalhe = (peca: Peca): string => {
    switch (peca.papel) {
      case "cpu":
        return `${anosDeExperiencia()} ${t("years")} · ${CIDADE}`
      case "ram":
        return `${skills.length} · ${skills.slice(0, 3).map((s) => t(s.nameKey)).join(" · ")}`
      case "pcie":
        return `${projects.length} ${t("placaPlacas")}`
      case "armazenamento":
        return EMPRESA_ATUAL.nome
      case "vrm":
        return `${dados.github.repos} repos · ${dados.github.stars}★ · ${dados.github.forks}⑂`
      case "clock":
        return dados.playlist?.faixas[0] ? `♪ ${dados.playlist.faixas[0].titulo}` : t("nowBuilding")
      case "terminal":
        return "C# · F#"
      case "io":
        return (peca.portas ?? []).map((p) => p.rotulo).join(" · ")
      case "forca":
        return t("buyMeACoffee")
      case "dip":
        return t("placaIdioma")
      case "led":
        return t("placaTema")
      case "jumper":
        return t("placaClassico")
    }
  }

  return (
    <div className="mx-auto max-w-xl overflow-hidden rounded-xl border border-amber-700/20 bg-areia-50/80 shadow-sm dark:border-amber-200/15 dark:bg-navy-900/70">
      <p className="border-b border-amber-700/15 bg-areia-100/70 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-amber-800/70 dark:border-amber-200/10 dark:bg-navy-800/70 dark:text-amber-200/60">
        VR-MB · REV 2.0
      </p>

      {PECAS.map((peca) => {
        const rotulo = `${t(peca.rotuloKey)} — ${detalhe(peca)}`

        if (peca.papel === "dip") {
          return (
            <Celula
              key={peca.id}
              peca={peca}
              resumo={t("placaIdioma")}
              acao={
                <div className="flex gap-1">
                  {IDIOMAS.map((idioma) => (
                    <button
                      key={idioma.codigo}
                      type="button"
                      onClick={() => setLanguage(idioma.codigo)}
                      aria-pressed={language === idioma.codigo}
                      className={`rounded-md px-2 py-1 font-mono text-[11px] transition-colors ${
                        language === idioma.codigo
                          ? "bg-amber-300 text-slate-900"
                          : "bg-slate-200/70 text-slate-600 dark:bg-navy-700 dark:text-slate-300"
                      }`}
                    >
                      <span className="sr-only">{t(idioma.nomeKey)}</span>
                      {idioma.silk}
                    </button>
                  ))}
                </div>
              }
            />
          )
        }

        /* O console nao leva a lugar nenhum: no celular ele e uma linha de
           especificacao, nao um destino. O terminal interativo de verdade
           mora no Hero da home. */
        if (peca.papel === "terminal") {
          return <Celula key={peca.id} peca={peca} resumo={t(peca.rotuloKey)} acao={<span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">C# · F#</span>} />
        }

        if (peca.papel === "led") {
          return (
            <Celula
              key={peca.id}
              peca={peca}
              resumo={t("placaTema")}
              aoClicar={() => setTheme(escuro ? "light" : "dark")}
              pressionado={escuro}
              acao={
                <span className="flex items-center gap-2 rounded-md bg-slate-200/70 px-2 py-1 font-mono text-[11px] text-slate-600 dark:bg-navy-700 dark:text-slate-300">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${escuro ? "bg-amber-300 shadow-[0_0_6px_rgba(252,211,77,0.8)]" : "bg-slate-400"}`}
                  />
                  {escuro ? "ON" : "OFF"}
                </span>
              }
            />
          )
        }

        if (peca.portas) {
          return (
            <Celula
              key={peca.id}
              peca={peca}
              resumo={t(peca.rotuloKey)}
              acao={
                <div className="flex gap-1">
                  {peca.portas.map((porta) => (
                    <a
                      key={porta.rotulo}
                      href={porta.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-md bg-slate-200/70 px-2 py-1 font-mono text-[11px] text-slate-600 dark:bg-navy-700 dark:text-slate-300"
                    >
                      <span className="sr-only">{porta.rotulo}</span>
                      {porta.rotulo.slice(0, 2).toUpperCase()}
                    </a>
                  ))}
                </div>
              }
            />
          )
        }

        const conteudo = (
          <>
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-amber-700/70 dark:text-amber-200/50">
                {peca.silk}
              </p>
              <p className="truncate text-sm font-semibold text-slate-800 dark:text-white">{t(peca.rotuloKey)}</p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">{detalhe(peca)}</p>
            </div>
            {peca.externo ? (
              <ArrowUpRight className="h-4 w-4 shrink-0 text-amber-700/70 dark:text-amber-200/60" />
            ) : (
              <ChevronRight className="h-4 w-4 shrink-0 text-amber-700/70 dark:text-amber-200/60" />
            )}
          </>
        )

        const classe =
          "flex items-center gap-3 border-b border-amber-700/15 px-4 py-3 last:border-b-0 active:bg-amber-100/40 dark:border-amber-200/10 dark:active:bg-navy-800"

        if (peca.secao) {
          return (
            <button key={peca.id} type="button" onClick={() => aoAbrir(peca.secao as Secao)} aria-label={rotulo} className={`w-full text-left ${classe}`}>
              {conteudo}
            </button>
          )
        }

        return peca.externo ? (
          <a key={peca.id} href={peca.href} target="_blank" rel="noopener noreferrer" aria-label={rotulo} className={classe}>
            {conteudo}
          </a>
        ) : (
          <Link key={peca.id} href={peca.href ?? "/classico"} aria-label={rotulo} className={classe}>
            {conteudo}
          </Link>
        )
      })}
    </div>
  )
}
