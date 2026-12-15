"use client"

import Link from "next/link"
import { CircuitBoard } from "lucide-react"

import { useLanguage } from "@/components/language-provider"

/**
 * A volta para a placa, a partir do portfolio classico.
 *
 * Desde que a placa virou a raiz, este botao e o caminho de volta — e nao mais
 * a descoberta de uma alternativa. Continua entre os controles fixos pelo mesmo
 * motivo de antes: o rodape e onde a pessoa chega depois de ter rolado a pagina
 * inteira, ou seja, depois de nao precisar mais dele.
 *
 * `left-16` porque `left-4` e o alternador de tema e a direita ja tem o
 * seletor de idioma (`right-4`) e o cafe (`right-28`).
 */
export default function IrParaPlaca() {
  const { t } = useLanguage()

  return (
    <Link
      href="/"
      className="fixed left-16 top-4 z-50 flex items-center gap-1.5 rounded-full bg-navy-900/85 px-3 py-2 text-xs font-medium text-amber-200 shadow-lg backdrop-blur-sm transition-colors hover:bg-navy-800 dark:bg-areia-100/90 dark:text-navy-900 dark:hover:bg-areia-50"
    >
      <CircuitBoard className="h-3.5 w-3.5 shrink-0" />
      <span className="hidden sm:inline">{t("placaTitulo")}</span>
    </Link>
  )
}
