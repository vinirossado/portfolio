"use client"

import { Github } from "lucide-react"

import { useLanguage } from "@/components/language-provider"
import { Folha, Medidor, DEDOS } from "@/components/placa/paineis/base"
import type { RepoResumo } from "@/lib/github"
import { skills, type Skill } from "@/lib/skills"

/**
 * Skills: a tabela legivel, dentro do modulo.
 *
 * Esta peca ja teve as duas versoes erradas. Primeiro foi tabela pura num
 * fundo liso — legivel e sem nenhum parentesco com o pente de DIMM de onde ela
 * abre. Depois virou chip soldado, com o nome dentro de um retangulo escuro de
 * 100px: tinha a forma certa e ficou dificil de ler, que e o oposto do que
 * esta secao existe para fazer.
 *
 * O que sobrou das duas: a MOLDURA e do modulo — cabecalho de categoria, borda,
 * e a aresta de dedos dourados com o entalhe de chaveamento embaixo —, e o
 * CONTEUDO e a tabela, uma linha por skill, com barra de tempo relativo e
 * numero alinhado a direita.
 *
 * A metafora fica onde ela nao disputa com a leitura: na borda.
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
      <div className="gap-x-8 sm:columns-2">
        {grupos.map(([categoria, doGrupo]) => (
          <article
            key={categoria}
            className="mb-5 break-inside-avoid overflow-hidden rounded-md border border-amber-700/30 bg-areia-50/80 shadow-sm dark:border-amber-200/20 dark:bg-navy-800/70"
          >
            <header className="flex items-baseline justify-between gap-3 border-b border-dashed border-amber-700/30 px-3 py-2 dark:border-amber-200/20">
              <h3 className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-amber-800 dark:text-amber-200">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 rounded-full border border-amber-600/70 bg-amber-500/40 dark:border-amber-300/60 dark:bg-amber-300/30"
                />
                {categoria}
              </h3>
              <span className="font-mono text-[10px] tabular-nums text-slate-500 dark:text-slate-400">
                {doGrupo.length} MOD
              </span>
            </header>

            <ul className="divide-y divide-slate-200/70 px-3 py-1 dark:divide-navy-900/70">
              {doGrupo.map((skill) => (
                <Medidor
                  key={skill.nameKey}
                  rotulo={t(skill.nameKey)}
                  fracao={skill.year / maior}
                  valor={skill.year >= 1 ? `${Math.round(skill.year)}a` : `${Math.round(skill.year * 12)}m`}
                  destaque={skill.year === maior}
                  /* O contador de repositorios so aparece quando a skill TEM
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

            {/* A aresta de contato, com o entalhe que impede o pente de entrar
                ao contrario. E so aqui que a metafora aparece — na borda, onde
                ela nao disputa espaco com o nome da tecnologia. */}
            <div aria-hidden="true" className="flex gap-2 px-3 pb-2 pt-1">
              <span className="h-[5px] w-[32%]" style={DEDOS} />
              <span className="h-[5px] flex-1" style={DEDOS} />
            </div>
          </article>
        ))}
      </div>
    </Folha>
  )
}
