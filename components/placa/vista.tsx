"use client"

import { useState } from "react"

import type { DadosDaPlaca } from "@/components/placa/corpos"
import ListaDePartes from "@/components/placa/lista-de-partes"
import Painel from "@/components/placa/painel"
import PlacaMae from "@/components/placa/placa-mae"
import TituloDaPlaca from "@/components/placa/titulo"
import { ProvedorDoConsole } from "@/components/placa/usar-linguagem-do-console"
import { useLanguage } from "@/components/language-provider"
import type { Secao } from "@/lib/placa"

/**
 * A casca da vista: placa no desktop, lista no celular, painel por cima das
 * duas.
 *
 * O estado da secao aberta mora aqui, e nao dentro da placa, porque a lista do
 * celular abre o mesmo painel. Um estado so, duas apresentacoes.
 *
 * A troca entre placa e lista e CSS (`hidden lg:flex` / `lg:hidden`) e nao
 * medicao de janela em JS: o site e `output: 'export'`, e medir a viewport na
 * renderizacao daria divergencia de hidratacao.
 */
export default function Vista({ dados }: { dados: DadosDaPlaca }) {
  const [secao, setSecao] = useState<Secao | null>(null)
  const { t } = useLanguage()

  return (
    /* O provedor embrulha a placa E o painel porque os dois mostram o mesmo
       console: o modulo da placa e a janela maximizada sao a mesma escolha de
       linguagem vista em dois tamanhos. */
    <ProvedorDoConsole>
      {/* Desktop: a placa ocupa a janela inteira. Sem cabecalho por cima —
          a CPU ja diz de quem e o portfolio, e um titulo em cima da placa a
          empurraria para baixo da dobra, que e o que tirava a imersao. */}
      <div className="hidden h-svh w-full items-center justify-center overflow-hidden p-[1.2vmin] lg:flex">
        <h1 className="sr-only">{t("placaTitulo")} — Vinicius Rossado</h1>
        <PlacaMae dados={dados} aoAbrir={setSecao} />
      </div>

      <div className="px-4 py-8 lg:hidden">
        <TituloDaPlaca />
        <div className="mt-6">
          <ListaDePartes dados={dados} aoAbrir={setSecao} />
        </div>
      </div>

      {secao && <Painel secao={secao} dados={dados} aoFechar={() => setSecao(null)} />}
    </ProvedorDoConsole>
  )
}
