"use client"

import { ExternalLink } from "lucide-react"

import { useLanguage } from "@/components/language-provider"
import { Etiquetas, Folha } from "@/components/placa/paineis/base"
import { anosDeExperiencia, CARREIRA_INICIO, segmentosDaCarreira } from "@/lib/career"
import { experiences } from "@/lib/experiencia"

/**
 * A carreira como tabela: uma linha por passagem, periodo a esquerda.
 *
 * A secao da home e uma timeline com expandir/recolher — oito cards grandes,
 * cada um precisando de um clique para contar o que fez. Num painel que ja e
 * uma camada sobre a placa, clicar para abrir dentro do que abriu e uma camada
 * a mais. Aqui tudo esta aberto, e o que some e a descricao longa: fica o
 * cargo, o lugar e a stack, que e o que se compara entre linhas.
 */
export default function PainelTrajetoria() {
  const { t } = useLanguage()
  const segmentos = segmentosDaCarreira()
  /* `ate` carrega a fracao do ano para a barra; a legenda mostra o ano cheio. */
  const fim = Math.floor(segmentos[segmentos.length - 1].ate)

  return (
    <Folha
      resumo={`${anosDeExperiencia()} ${t("years")} · ${experiences.length} ${t("placaPassagens")} · ${CARREIRA_INICIO}→${fim}`}
    >
      {/* A mesma barra da peca, em tamanho de leitura. */}
      <div className="mb-7">
        <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-sm">
          {segmentos.map((s, i) => (
            <span
              key={s.empresa}
              title={`${s.empresa} · ${s.de}`}
              style={{ flexGrow: s.fracao }}
              className={
                i === segmentos.length - 1 ? "bg-amber-500 dark:bg-amber-300" : "bg-slate-400/50 dark:bg-navy-600"
              }
            />
          ))}
        </div>
        <div className="mt-1 flex justify-between font-mono text-[11px] text-slate-500 dark:text-slate-400">
          <span>{CARREIRA_INICIO}</span>
          <span>{fim}</span>
        </div>
      </div>

      <ul className="divide-y divide-slate-200/70 dark:divide-navy-800">
        {experiences.map((exp) => {
          const url = exp.companyUrlKey ? t(exp.companyUrlKey) : null
          return (
            <li
              key={exp.id}
              className={`flex flex-col gap-1 py-3 sm:flex-row sm:gap-5 ${
                exp.current ? "border-l-2 border-amber-500 pl-3 dark:border-amber-300" : "pl-[14px]"
              }`}
            >
              <span className="w-32 shrink-0 font-mono text-xs tabular-nums text-amber-800/80 dark:text-amber-200/70">
                {t(exp.periodKey)}
              </span>

              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-800 dark:text-white">
                  {url ? (
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:text-amber-700 dark:hover:text-amber-200"
                    >
                      {t(exp.companyKey)}
                      <ExternalLink size={11} aria-hidden="true" />
                    </a>
                  ) : (
                    t(exp.companyKey)
                  )}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300">{t(exp.titleKey)}</p>
                <div className="mt-1">
                  <Etiquetas itens={exp.technologies} />
                </div>
              </div>

              <span className="shrink-0 font-mono text-[11px] text-slate-500 dark:text-slate-400 sm:text-right">
                {t(exp.locationKey)}
              </span>
            </li>
          )
        })}
      </ul>
    </Folha>
  )
}
