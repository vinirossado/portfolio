"use client"

import { useLanguage } from "@/components/language-provider"

/**
 * O cabecalho da placa.
 *
 * Componente separado por uma razao so: `app/placa/page.tsx` e Server Component
 * (le GitHub e Apple Music no build) e `t()` vem de um contexto de cliente.
 * Marcar a pagina inteira como cliente para traduzir dois paragrafos jogaria as
 * duas leituras para o navegador.
 */
export default function TituloDaPlaca() {
  const { t } = useLanguage()

  return (
    <header className="mt-4 max-w-2xl">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-amber-700/70 dark:text-amber-200/55">
        VR-MB · REV 2.0
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white md:text-4xl">
        {t("placaTitulo")}
      </h1>
      <p className="mt-3 text-slate-600 dark:text-slate-300">{t("placaSubtitulo")}</p>
    </header>
  )
}
