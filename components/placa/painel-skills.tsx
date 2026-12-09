"use client"

import { Github } from "lucide-react"

import { useLanguage } from "@/components/language-provider"
import type { RepoResumo } from "@/lib/github"
import { skills, type Skill } from "@/lib/skills"

/**
 * A secao de skills redesenhada para a placa: um datasheet, nao um grid de
 * cards.
 *
 * A secao da home mostra 19 cards iguais num grid com uma coluna de detalhe ao
 * lado — e uma pagina inteira, e dentro de um painel sobre a placa ela chegava
 * como outro site. Aqui a mesma informacao vira o que um datasheet de modulo
 * de memoria tem: tabela agrupada, uma linha por item, numero alinhado a
 * direita.
 *
 * Agrupado por CATEGORIA porque 19 linhas corridas nao se le. A categoria ja
 * existia em `lib/skills.tsx` (`categoryKey`) e nao aparecia em lugar nenhum
 * da placa.
 *
 * Tamanhos em `rem`/`px` do Tailwind, e NAO em `cqw` como nos corpos das
 * pecas: o painel nao esta dentro do container da placa, entao `cqw`
 * resolveria contra a viewport e o texto sairia minusculo no celular.
 */

/** Agrupa preservando a ordem em que as categorias aparecem na lista. */
function porCategoria(t: (chave: string) => string): Array<[string, Skill[]]> {
  const grupos = new Map<string, Skill[]>()
  for (const skill of skills) {
    const categoria = t(skill.categoryKey)
    const atual = grupos.get(categoria)
    if (atual) atual.push(skill)
    else grupos.set(categoria, [skill])
  }
  return [...grupos.entries()]
}

function Linha({ skill, maior, repos, t }: { skill: Skill; maior: number; repos: number; t: (c: string) => string }) {
  const duracao = skill.year >= 1 ? `${Math.round(skill.year)}a` : `${Math.round(skill.year * 12)}m`

  return (
    <li className="flex items-center gap-3 py-1.5">
      <span className="w-28 shrink-0 truncate text-sm text-slate-700 dark:text-slate-200">{t(skill.nameKey)}</span>

      <span className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-slate-300/60 dark:bg-navy-700">
        <span
          className="block h-full rounded-full bg-amber-500 dark:bg-amber-300"
          style={{ width: `${Math.max(2, (skill.year / maior) * 100)}%` }}
        />
      </span>

      <span className="w-8 shrink-0 text-right font-mono text-xs tabular-nums text-amber-800/80 dark:text-amber-200/70">
        {duracao}
      </span>

      {/* O numero de repositorios so aparece quando a skill TEM linguagem
          propria no GitHub. Um zero ali diria "nao uso", quando o que ele diz
          e "isto nao e uma linguagem". */}
      <span className="flex w-12 shrink-0 items-center justify-end gap-1 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
        {skill.github ? (
          <>
            <Github size={11} aria-hidden="true" />
            {repos}
          </>
        ) : (
          <span aria-hidden="true">—</span>
        )}
      </span>
    </li>
  )
}

export default function PainelSkills({ repos }: { repos: RepoResumo[] }) {
  const { t } = useLanguage()
  const grupos = porCategoria(t)
  const maior = Math.max(...skills.map((s) => s.year))
  const contarRepos = (skill: Skill) =>
    skill.github ? repos.filter((r) => r.language === skill.github).length : 0

  return (
    <div className="px-5 py-6 sm:px-8 sm:py-8">
      <p className="font-mono text-xs uppercase tracking-[0.22em] text-amber-700/70 dark:text-amber-200/55">
        {skills.length} MOD · {grupos.length} CAT · {Math.round(maior)}Y MAX
      </p>

      {/* Colunas de CSS e nao grid: cada categoria tem um numero diferente de
          linhas, e `columns` empacota as alturas desiguais sozinho. */}
      <div className="mt-6 gap-x-10 sm:columns-2">
        {grupos.map(([categoria, doGrupo]) => (
          <section key={categoria} className="mb-6 break-inside-avoid">
            <header className="flex items-baseline justify-between gap-3 border-b border-amber-700/25 pb-1 dark:border-amber-200/20">
              <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-amber-800 dark:text-amber-200">
                {categoria}
              </h3>
              <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                {doGrupo.length} MOD
              </span>
            </header>

            <ul className="mt-1 divide-y divide-slate-200/70 dark:divide-navy-800">
              {doGrupo.map((skill) => (
                <Linha key={skill.nameKey} skill={skill} maior={maior} repos={contarRepos(skill)} t={t} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
