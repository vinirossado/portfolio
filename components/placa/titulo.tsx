"use client"

import { useLanguage } from "@/components/language-provider"
import { anosDeExperiencia, CARREIRA_INICIO, CIDADE } from "@/lib/career"

/**
 * O cabecalho da vista de celular.
 *
 * Ele dizia "Placa-mae" e explicava que o portfolio estava desenhado como uma
 * placa — abaixo de `lg` nao ha placa nenhuma, so a lista. Era um titulo para
 * uma figura que a pessoa nao esta vendo, e uma legenda para ela.
 *
 * Entao o cabecalho passa a ser o que a CPU e na placa: a identificacao.
 * Mesmo designador (`U1 · VR-2017`), mesmo nome, mesmo cargo — a lista abaixo
 * e o resto dos componentes, cada um com a sua serigrafia.
 *
 * Componente separado por uma razao so: `app/placa/page.tsx` e Server
 * Component (le GitHub e Apple Music no build) e `t()` vem de um contexto de
 * cliente. Marcar a pagina inteira como cliente para traduzir duas linhas
 * jogaria as duas leituras para o navegador.
 */
export default function TituloDaPlaca() {
  const { t } = useLanguage()

  /* Mesma caixa da lista abaixo. Sem `mx-auto` o titulo ficava encostado a
     esquerda enquanto a lista centralizava — invisivel no celular, onde os
     dois ocupam a largura toda, e obvio num tablet. */
  return (
    <header className="mx-auto w-full max-w-xl sm:max-w-3xl">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-amber-700/70 dark:text-amber-200/55">
        U1 · VR-{CARREIRA_INICIO}
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
        Vinicius Rossado
      </h1>
      <p className="mt-1 text-slate-600 dark:text-slate-300">{t("seniorEngineer")}</p>
      <p className="mt-1 font-mono text-xs uppercase tracking-[0.16em] text-amber-700/70 dark:text-amber-200/55">
        {anosDeExperiencia()}Y · PT EN RU ET · {CIDADE.toUpperCase()}
      </p>
      <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">{t("placaListaSub")}</p>
    </header>
  )
}
