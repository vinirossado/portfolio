"use client"

import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import type { ReactNode } from "react"

import { useLanguage } from "@/components/language-provider"
import {
  CorpoArmazenamento,
  CorpoClock,
  CorpoCpu,
  CorpoPcie,
  CorpoRam,
  CorpoVrm,
  type DadosDaPlaca,
} from "@/components/placa/corpos"
import CorpoTerminal from "@/components/placa/corpo-terminal"
import { CorpoDip, CorpoForca, CorpoIo, CorpoJumper, CorpoLed } from "@/components/placa/corpos-io"
import { GRADE, type Peca, type Secao } from "@/lib/placa"

/**
 * Uma peca na placa: a moldura, a posicao e a escolha do corpo.
 *
 * A posicao vem da grade de `lib/placa.ts` convertida em PORCENTAGEM, nao em
 * pixel. E o que faz a placa escalar sem recalcular: o container tem
 * `aspect-[30/24]`, igual ao viewBox do SVG das trilhas, entao a peca cai
 * exatamente sobre a via que a trilha desenhou.
 */

type Tradutor = (chave: string) => string

/* Switch exaustivo de proposito: `Papel` e uma uniao fechada, entao adicionar
   um papel novo em lib/placa.ts sem desenhar o corpo dele vira erro de
   compilacao em vez de um retangulo vazio na placa. */
function corpo(peca: Peca, dados: DadosDaPlaca, t: Tradutor, aoAbrir: (secao: Secao) => void): ReactNode {
  switch (peca.papel) {
    case "cpu":
      return <CorpoCpu dados={dados} t={t} />
    case "ram":
      return <CorpoRam dados={dados} t={t} />
    case "pcie":
      return <CorpoPcie dados={dados} t={t} />
    case "armazenamento":
      return <CorpoArmazenamento dados={dados} t={t} />
    case "vrm":
      return <CorpoVrm dados={dados} t={t} />
    case "clock":
      return <CorpoClock dados={dados} t={t} />
    case "terminal":
      return <CorpoTerminal dados={dados} t={t} aoAbrir={aoAbrir} />
    case "io":
      return <CorpoIo peca={peca} t={t} />
    case "forca":
      return <CorpoForca t={t} />
    case "dip":
      return <CorpoDip />
    case "led":
      return <CorpoLed t={t} />
    case "jumper":
      return <CorpoJumper t={t} />
  }
}

/* `bg-white/90` e nao `areia-50`: no tema claro a placa ja e creme, e cartao
   creme sobre placa creme nao separa — o contraste inteiro do tema vinha de
   nada. No escuro o navy do cartao ja destaca do navy mais fundo da placa. */
const MOLDURA =
  "relative block h-full w-full overflow-hidden rounded-[0.35cqw] border border-amber-700/25 bg-white/90 shadow-sm backdrop-blur-[1px] transition-[transform,border-color,box-shadow] duration-200 dark:border-amber-200/20 dark:bg-navy-900/80"

const CLICAVEL =
  "group hover:-translate-y-[0.12cqw] hover:border-amber-600/70 hover:shadow-[0_0.4cqw_1.2cqw_-0.3cqw_rgba(180,83,9,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:hover:border-amber-300/60"

/** A seta que aparece no hover — a dica de que a peca leva a algum lugar. */
function Seta() {
  return (
    <ArrowUpRight
      className="pointer-events-none absolute right-[0.3cqw] top-[0.3cqw] h-[0.9cqw] w-[0.9cqw] text-amber-700/0 transition-colors group-hover:text-amber-700 group-focus-visible:text-amber-700 dark:group-hover:text-amber-200 dark:group-focus-visible:text-amber-200"
      aria-hidden="true"
    />
  )
}

export default function Parte({
  peca,
  dados,
  aoAbrir,
}: {
  peca: Peca
  dados: DadosDaPlaca
  aoAbrir: (secao: Secao) => void
}) {
  const { t } = useLanguage()

  const posicao = {
    left: `${(peca.x / GRADE.largura) * 100}%`,
    top: `${(peca.y / GRADE.altura) * 100}%`,
    width: `${(peca.w / GRADE.largura) * 100}%`,
    height: `${(peca.h / GRADE.altura) * 100}%`,
  }

  const dentro = corpo(peca, dados, t, aoAbrir)

  return (
    <div className="absolute" style={posicao}>
      {peca.secao && !peca.abrePeloCorpo ? (
        /* Abre o painel sobre a placa. Botao e nao link: nao ha navegacao, e um
           link que nao navega mente para o teclado e para o leitor de tela. */
        <button
          type="button"
          onClick={() => aoAbrir(peca.secao as Secao)}
          title={t("placaAbrir")}
          className={`${MOLDURA} ${CLICAVEL} text-left`}
        >
          {dentro}
          <Seta />
        </button>
      ) : peca.href && peca.externo ? (
        <a
          href={peca.href}
          target="_blank"
          rel="noopener noreferrer"
          title={t(peca.rotuloKey)}
          className={`${MOLDURA} ${CLICAVEL}`}
        >
          {dentro}
          <Seta />
        </a>
      ) : peca.href ? (
        <Link href={peca.href} title={t(peca.rotuloKey)} className={`${MOLDURA} ${CLICAVEL}`}>
          {dentro}
          <Seta />
        </Link>
      ) : (
        /* Peca que age na propria placa (I/O, DIP, LED): a moldura nao e
           clicavel, os controles dentro dela sao. Um link por fora roubaria o
           clique dos botoes.

           O console cai aqui tambem, por `abrePeloCorpo`: ele TEM destino, mas
           abri-lo pela moldura exigiria aninhar as abas C#/F# dentro de um
           `<button>`. O controle que abre mora no cabecalho da janela, junto
           das abas, que e onde um terminal de verdade poe o maximizar. */
        <div className={MOLDURA}>{dentro}</div>
      )}
    </div>
  )
}
