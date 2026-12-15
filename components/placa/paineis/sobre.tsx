"use client"

import { CreditCard, ExternalLink, Network, Smartphone, Terminal } from "lucide-react"
import type { ReactNode } from "react"

import { comEmpresa, realce } from "@/components/about"
import { useLanguage } from "@/components/language-provider"
import { Folha } from "@/components/placa/paineis/base"
import { anosDeExperiencia, CARREIRA_INICIO, CIDADE, EMPRESA_ATUAL } from "@/lib/career"

/**
 * Sobre, como a folha de identificacao de um encapsulamento.
 *
 * A primeira versao era so texto cinza em duas colunas: correta, e dificil de
 * ler — corpo pequeno, contraste baixo, nenhuma entrada visual. Aqui o que
 * manda e a hierarquia: a identificacao em cima com a foto tratada como a
 * pastilha dentro do encapsulamento, e cada dominio num bloco com o icone que
 * a home ja usa para ele.
 *
 * O icone nao e enfeite: sao quatro paragrafos de assunto diferente, e sem uma
 * ancora visual cada um deles comeca igual ao anterior.
 */

const DOMINIOS = [
  { tituloKey: "aboutDomainEvents", corpoKey: "aboutDomainEventsBody", Icone: Network },
  { tituloKey: "aboutDomainPayments", corpoKey: "aboutDomainPaymentsBody", Icone: CreditCard },
  { tituloKey: "aboutDomainMobile", corpoKey: "aboutDomainMobileBody", Icone: Smartphone },
  { tituloKey: "aboutDomainTooling", corpoKey: "aboutDomainToolingBody", Icone: Terminal },
] as const

function Campo({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <div>
      <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
        {rotulo}
      </dt>
      <dd className="mt-1 text-sm font-medium text-slate-800 dark:text-white">{children}</dd>
    </div>
  )
}

export default function PainelSobre() {
  const { t } = useLanguage()

  return (
    <Folha resumo={`U1 · VR-${CARREIRA_INICIO} · ${anosDeExperiencia()}Y · ${CIDADE.toUpperCase()}`}>
      <div className="flex items-center gap-4 sm:gap-5">
        {/* A foto tratada como a pastilha: moldura de soquete em volta, canto
            do pino 1 marcado. E o mesmo tratamento que a CPU recebe na placa,
            para o painel abrir parecendo a peca de onde ele veio. */}
        <div className="relative shrink-0 rounded-md border-2 border-slate-400/60 p-1 dark:border-navy-500">
          <span
            aria-hidden="true"
            className="absolute left-1.5 top-1.5 h-2 w-2 rounded-full bg-amber-500 dark:bg-amber-300"
          />
          <img
            src="/vinicius.b8a07633.webp"
            alt=""
            className="h-20 w-20 rounded-sm object-cover sm:h-24 sm:w-24"
            style={{ objectPosition: "center 25%" }}
          />
        </div>

        <div className="min-w-0">
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
            Vinicius Rossado
          </h2>
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">{t("seniorEngineer")}</p>
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-amber-700/20 py-5 dark:border-amber-200/15 sm:grid-cols-4">
        <Campo rotulo="ROLE">{t("seniorEngineer")}</Campo>
        <Campo rotulo="EMPLOYER">
          {/* O link para a empresa estava so na secao da home. Nome de empresa
              que nao leva a lugar nenhum e um beco num documento. */}
          <a
            href={EMPRESA_ATUAL.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-amber-700 dark:hover:text-amber-200"
          >
            {EMPRESA_ATUAL.nome}
            <ExternalLink size={12} aria-hidden="true" />
          </a>
        </Campo>
        <Campo rotulo="SINCE">{CARREIRA_INICIO}</Campo>
        <Campo rotulo="LANG">
          <span className="font-mono text-[13px] tracking-wider">PT EN RU ET</span>
        </Campo>
      </dl>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {DOMINIOS.map(({ tituloKey, corpoKey, Icone }) => (
          <section
            key={tituloKey}
            className="rounded-md border border-amber-700/25 bg-areia-50/70 p-4 dark:border-amber-200/15 dark:bg-navy-800/60"
          >
            <header className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[3px] bg-amber-500/20 text-amber-800 dark:bg-amber-300/15 dark:text-amber-200">
                <Icone className="h-4 w-4" />
              </span>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-amber-800 dark:text-amber-200">
                {t(tituloKey)}
              </h3>
            </header>
            {/* `realce` e nao texto puro: o corpo traduzido carrega `**` em
                volta do nome proprio que ancora o dominio. */}
            <p className="mt-3 text-[15px] leading-relaxed text-slate-700 dark:text-slate-200">
              {realce(comEmpresa(t(corpoKey)))}
            </p>
          </section>
        ))}
      </div>
    </Folha>
  )
}
