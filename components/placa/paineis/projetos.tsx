"use client"

import { ExternalLink, Github } from "lucide-react"

import { useLanguage } from "@/components/language-provider"
import { Etiquetas, Folha } from "@/components/placa/paineis/base"
import { projects } from "@/lib/projetos"

/**
 * Os projetos como tabela de componentes, com a miniatura no lugar do card.
 *
 * A secao da home mostra nove cards grandes com galeria e modal proprio —
 * modal dentro de modal, que e o que aconteceria aqui. E ela mostra TRES por
 * tela: quem quer comparar o que eu construi rola tres vezes. A tabela mostra
 * os dez de uma vez com a stack de cada um alinhada, que e a pergunta que um
 * recrutador realmente faz.
 *
 * A miniatura fica quando EXISTE: seis dos dez projetos apontam para
 * `/placeholder.svg`, e dez linhas com seis quadrados brancos iguais nao
 * informam nada — informam que falta imagem. Nesses, o lugar da miniatura
 * recebe a marcacao do tipo, que e o que uma peca sem serigrafia de fabricante
 * teria.
 */

const TIPO: Record<string, string> = { ios: "IOS", terminal: "CLI", web: "WEB" }

export default function PainelProjetos() {
  const { t } = useLanguage()

  return (
    <Folha resumo={`${projects.length} ${t("placaPlacas")} · PCIE_X16`}>
      <ul className="divide-y divide-slate-200/70 dark:divide-navy-800">
        {projects.map((projeto) => (
          <li key={projeto.id} className="flex items-center gap-4 py-3">
            {projeto.image.startsWith("/placeholder") ? (
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-amber-700/20 bg-amber-500/10 font-mono text-[11px] tracking-wider text-amber-800/70 dark:border-amber-200/15 dark:bg-amber-300/10 dark:text-amber-200/60">
                {TIPO[projeto.kind]}
              </span>
            ) : (
              <img
                src={projeto.image}
                alt=""
                loading="lazy"
                className="h-12 w-12 shrink-0 rounded-md border border-amber-700/20 object-cover dark:border-amber-200/15"
              />
            )}

            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-white">
                <span className="truncate">{t(projeto.titleKey)}</span>
                <span className="shrink-0 rounded-sm bg-amber-500/15 px-1.5 py-px font-mono text-[10px] tracking-wider text-amber-800 dark:bg-amber-300/15 dark:text-amber-200">
                  {TIPO[projeto.kind]}
                </span>
              </p>
              <Etiquetas itens={projeto.tags} max={6} />
            </div>

            <div className="flex shrink-0 items-center gap-1">
              {projeto.githubUrl ? (
                <a
                  href={projeto.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${t(projeto.titleKey)} — ${t("viewOnGithub")}`}
                  className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-amber-700 dark:text-slate-400 dark:hover:bg-navy-700 dark:hover:text-amber-200"
                >
                  <Github size={15} />
                </a>
              ) : null}
              {projeto.liveUrl ? (
                <a
                  href={projeto.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${t(projeto.titleKey)} — ${t("visitWebsite")}`}
                  className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-amber-700 dark:text-slate-400 dark:hover:bg-navy-700 dark:hover:text-amber-200"
                >
                  <ExternalLink size={15} />
                </a>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </Folha>
  )
}
