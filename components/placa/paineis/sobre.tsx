"use client"

import { comEmpresa, realce } from "@/components/about"
import { useLanguage } from "@/components/language-provider"
import { Bloco, Folha } from "@/components/placa/paineis/base"
import { anosDeExperiencia, CARREIRA_INICIO, EMPRESA_ATUAL } from "@/lib/career"

/**
 * Sobre, como a folha de identificacao de um encapsulamento.
 *
 * A secao da home abre com a foto grande, e dentro deste painel ela repetia a
 * foto que a propria CPU mostra dois centimetros atras — a mesma imagem duas
 * vezes na mesma tela. Aqui a identificacao e textual, que e o que um
 * datasheet faz, e os quatro dominios viram blocos.
 */

const DOMINIOS = [
  ["aboutDomainEvents", "aboutDomainEventsBody"],
  ["aboutDomainPayments", "aboutDomainPaymentsBody"],
  ["aboutDomainMobile", "aboutDomainMobileBody"],
  ["aboutDomainTooling", "aboutDomainToolingBody"],
] as const

export default function PainelSobre() {
  const { t } = useLanguage()

  return (
    <Folha resumo={`${anosDeExperiencia()}Y · BILLUND, DK · PT EN RU ET`}>
      {/* A tabela de identificacao: tres campos, sem prosa. */}
      <dl className="mb-7 grid grid-cols-2 gap-x-8 gap-y-3 border-b border-amber-700/20 pb-6 dark:border-amber-200/15 sm:grid-cols-3">
        {[
          ["ROLE", t("seniorEngineer")],
          ["EMPLOYER", EMPRESA_ATUAL.nome],
          ["SINCE", `${CARREIRA_INICIO}`],
        ].map(([campo, valor]) => (
          <div key={campo}>
            <dt className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
              {campo}
            </dt>
            <dd className="mt-0.5 text-sm font-medium text-slate-800 dark:text-white">{valor}</dd>
          </div>
        ))}
      </dl>

      <div className="gap-x-10 sm:columns-2">
        {DOMINIOS.map(([tituloKey, corpoKey]) => (
          <Bloco key={tituloKey} titulo={t(tituloKey)}>
            {/* `realce` e nao texto puro: o corpo traduzido carrega `**` em
                volta do nome proprio que ancora o dominio, e sem ele os
                asteriscos apareciam crus no painel. */}
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {realce(comEmpresa(t(corpoKey)))}
            </p>
          </Bloco>
        ))}
      </div>
    </Folha>
  )
}
