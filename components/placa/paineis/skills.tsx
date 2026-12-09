"use client"

import { Github } from "lucide-react"

import { useLanguage } from "@/components/language-provider"
import { Bloco, Folha, Medidor } from "@/components/placa/paineis/base"
import type { RepoResumo } from "@/lib/github"
import { skills, type Skill } from "@/lib/skills"

/**
 * Skills como datasheet de modulo de memoria: tabela agrupada por categoria,
 * uma linha por item, numero alinhado a direita.
 *
 * Agrupado por CATEGORIA porque 19 linhas corridas nao se le. A categoria ja
 * existia em `lib/skills.tsx` e nao aparecia em lugar nenhum da placa.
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

export default function PainelSkills({ repos }: { repos: RepoResumo[] }) {
  const { t } = useLanguage()
  const grupos = porCategoria(t)
  const maior = Math.max(...skills.map((s) => s.year))

  return (
    <Folha resumo={`${skills.length} MOD · ${grupos.length} CAT · ${Math.round(maior)}Y MAX`}>
      {/* Colunas de CSS e nao grid: cada categoria tem um numero diferente de
          linhas, e `columns` empacota as alturas desiguais sozinho. */}
      <div className="gap-x-10 sm:columns-2">
        {grupos.map(([categoria, doGrupo]) => (
          <Bloco key={categoria} titulo={categoria} meta={`${doGrupo.length} MOD`}>
            <ul className="divide-y divide-slate-200/70 dark:divide-navy-800">
              {doGrupo.map((skill) => (
                <Medidor
                  key={skill.nameKey}
                  rotulo={t(skill.nameKey)}
                  fracao={skill.year / maior}
                  valor={skill.year >= 1 ? `${Math.round(skill.year)}a` : `${Math.round(skill.year * 12)}m`}
                  destaque={skill.year === maior}
                  /* O numero de repositorios so aparece quando a skill TEM
                     linguagem propria no GitHub. Um zero ali diria "nao uso",
                     quando o que ele diz e "isto nao e uma linguagem". */
                  extra={
                    skill.github ? (
                      <>
                        <Github size={11} aria-hidden="true" />
                        {repos.filter((r) => r.language === skill.github).length}
                      </>
                    ) : (
                      <span aria-hidden="true">—</span>
                    )
                  }
                />
              ))}
            </ul>
          </Bloco>
        ))}
      </div>
    </Folha>
  )
}
