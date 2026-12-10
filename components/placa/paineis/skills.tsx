"use client"

import { useLanguage } from "@/components/language-provider"
import { DEDOS, Folha } from "@/components/placa/paineis/base"
import type { RepoResumo } from "@/lib/github"
import { skills, type Skill } from "@/lib/skills"

/**
 * Skills como modulos de memoria.
 *
 * A versao anterior era uma tabela correta e sem gracas: as mesmas 19 linhas
 * da home, so que mais apertadas. Correto nao basta aqui — o painel abre de
 * dentro de um pente de DIMM, e o que ele mostra deveria ser um pente.
 *
 * Entao cada CATEGORIA vira um modulo, e cada skill vira um chip soldado nele:
 * nome, tempo e repositorios no corpo do chip, pernas nas duas bordas, e a
 * aresta de dedos dourados com o entalhe de chaveamento embaixo. A contagem
 * de chips por modulo passa a significar alguma coisa — quatro linguagens,
 * dois de mobile — em vez de ser so o comprimento de uma lista.
 *
 * A legibilidade nao foi sacrificada para isso: o nome continua em texto
 * normal dentro do chip, nao em serigrafia minuscula.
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

const PERNAS = {
  backgroundImage: "repeating-linear-gradient(to right, rgb(148 163 184 / 0.75) 0 3px, transparent 3px 8px)",
}

function Chip({ skill, repos, t }: { skill: Skill; repos: number; t: (c: string) => string }) {
  const duracao = skill.year >= 1 ? `${Math.round(skill.year)}a` : `${Math.round(skill.year * 12)}m`

  return (
    <div className="relative min-w-0 flex-1 rounded-[3px] bg-slate-800 px-1.5 py-2 text-center dark:bg-navy-950">
      {/* As pernas, nas duas bordas do encapsulamento. */}
      <span aria-hidden="true" className="absolute inset-x-1.5 -top-[3px] h-[3px]" style={PERNAS} />
      <span aria-hidden="true" className="absolute inset-x-1.5 -bottom-[3px] h-[3px]" style={PERNAS} />

      <p className="truncate text-[12px] font-medium leading-tight text-areia-100">{t(skill.nameKey)}</p>
      <p className="mt-0.5 font-mono text-[10px] leading-tight text-amber-300/85">
        {duracao}
        {/* O contador de repositorios so aparece quando a skill TEM linguagem
            propria no GitHub: um zero ali diria "nao uso", quando o que ele
            diz e "isto nao e uma linguagem". */}
        {skill.github ? ` · ${repos}⑂` : ""}
      </p>
    </div>
  )
}

function Modulo({
  categoria,
  doGrupo,
  repos,
  t,
}: {
  categoria: string
  doGrupo: Skill[]
  repos: RepoResumo[]
  t: (c: string) => string
}) {
  return (
    <article className="mb-5 break-inside-avoid rounded-md border border-amber-700/30 bg-areia-50/80 p-2.5 shadow-sm dark:border-amber-200/20 dark:bg-navy-800/70">
      <header className="mb-2.5 flex items-baseline justify-between gap-3">
        <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-amber-800 dark:text-amber-200">
          {categoria}
        </h3>
        <span className="font-mono text-[10px] tabular-nums text-slate-500 dark:text-slate-400">
          {doGrupo.length} MOD
        </span>
      </header>

      <div className="flex gap-1.5">
        {doGrupo.map((skill) => (
          <Chip
            key={skill.nameKey}
            skill={skill}
            repos={skill.github ? repos.filter((r) => r.language === skill.github).length : 0}
            t={t}
          />
        ))}
      </div>

      {/* A aresta de contato, com o entalhe que impede o pente de entrar ao
          contrario. Sem o entalhe seria so uma faixa listrada. */}
      <div aria-hidden="true" className="mt-2.5 flex gap-2">
        <span className="h-[5px] w-[32%] rounded-b-[1px]" style={DEDOS} />
        <span className="h-[5px] flex-1 rounded-b-[1px]" style={DEDOS} />
      </div>
    </article>
  )
}

export default function PainelSkills({ repos }: { repos: RepoResumo[] }) {
  const { t } = useLanguage()
  const grupos = porCategoria(t)
  const maior = Math.max(...skills.map((s) => s.year))

  return (
    <Folha resumo={`${skills.length} MOD · ${grupos.length} CAT · ${Math.round(maior)}Y MAX`}>
      {/* Colunas de CSS e nao grid: cada categoria tem um numero diferente de
          chips, e `columns` empacota as alturas desiguais sozinho. */}
      <div className="gap-x-8 sm:columns-2">
        {grupos.map(([categoria, doGrupo]) => (
          <Modulo key={categoria} categoria={categoria} doGrupo={doGrupo} repos={repos} t={t} />
        ))}
      </div>
    </Folha>
  )
}
