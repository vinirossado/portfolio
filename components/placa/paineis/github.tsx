"use client"

import { ExternalLink, Star } from "lucide-react"

import { useLanguage } from "@/components/language-provider"
import { Bloco, Folha, formatarData, Medidor } from "@/components/placa/paineis/base"
import type { GithubDados } from "@/lib/github"

/**
 * O GitHub como leitura de instrumento: percentual por linguagem e os
 * repositorios mais recentes.
 *
 * A secao da home abre com tres numeros grandes em cards, que e o formato de
 * destaque. Num datasheet o numero nao precisa ser grande para ser lido — ele
 * precisa estar alinhado com os outros. Entao os tres viram a linha de
 * resumo, e o espaco vai para o que nao cabia na home: QUAIS repositorios.
 */

export default function PainelGithub({ dados }: { dados: GithubDados }) {
  const { language, t } = useLanguage()
  const maior = dados.languages[0]?.pct ?? 1

  /* Os mais estrelados primeiro, e entre os sem estrela os mais recentes: uma
     lista ordenada so por data enche com repo de rascunho. */
  const destaques = [...dados.lista]
    .sort((a, b) => b.stargazers_count - a.stargazers_count || b.updated_at.localeCompare(a.updated_at))
    .slice(0, 8)

  return (
    <Folha
      resumo={`${dados.repos} REPOS · ${dados.stars} STARS · ${dados.forks} FORKS · ${t("ghLastPush")} ${formatarData(dados.lastPush, language)}`}
    >
      <div className="gap-x-10 sm:columns-2">
        <Bloco titulo={t("ghLanguages")} meta={`${dados.languages.length} LANG`}>
          <ul className="divide-y divide-slate-200/70 dark:divide-navy-800">
            {dados.languages.slice(0, 8).map((lingua) => (
              <Medidor
                key={lingua.name}
                rotulo={lingua.name}
                fracao={lingua.pct / maior}
                valor={`${Math.round(lingua.pct)}%`}
                destaque={lingua.pct === maior}
                extra={<>{lingua.count}</>}
              />
            ))}
          </ul>
        </Bloco>

        <Bloco titulo="REPOS" meta={`TOP ${destaques.length}`}>
          <ul className="divide-y divide-slate-200/70 dark:divide-navy-800">
            {destaques.map((repo) => (
              <li key={repo.id} className="py-1.5">
                <a
                  href={repo.html_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-baseline gap-2"
                >
                  <span className="min-w-0 flex-1 truncate text-sm text-slate-700 group-hover:text-amber-700 dark:text-slate-200 dark:group-hover:text-amber-200">
                    {repo.name}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {repo.language ?? "—"}
                  </span>
                  <span className="flex w-8 shrink-0 items-center justify-end gap-0.5 font-mono text-xs tabular-nums text-amber-800/80 dark:text-amber-200/70">
                    <Star size={10} aria-hidden="true" />
                    {repo.stargazers_count}
                  </span>
                  <ExternalLink
                    size={11}
                    aria-hidden="true"
                    className="shrink-0 text-slate-400 opacity-0 transition-opacity group-hover:opacity-100"
                  />
                </a>
              </li>
            ))}
          </ul>
        </Bloco>
      </div>
    </Folha>
  )
}
