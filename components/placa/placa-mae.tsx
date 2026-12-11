"use client"

import Parte from "@/components/placa/parte"
import type { DadosDaPlaca } from "@/components/placa/corpos"
import Discretos from "@/components/placa/discretos"
import Ornamentos from "@/components/placa/ornamentos"
import Pinagem from "@/components/placa/pinagem"
import Substrato from "@/components/placa/substrato"
import Trilhas from "@/components/placa/trilhas"
import { PECAS, type Secao } from "@/lib/placa"

/**
 * A placa montada: substrato, cobre e pinagem em SVG; as pecas em HTML por
 * cima.
 *
 * `container-type: inline-size` existe por uma razao so, e e a que faz a placa
 * parecer desenhada em vez de montada: com ele todo tamanho de fonte e
 * espacamento das pecas e em `cqw`, relativo a LARGURA DA PLACA. A placa inteira
 * escala como uma imagem, em qualquer janela, sem media query nenhuma.
 *
 * `aspect-[34/19]` e a mesma proporcao do viewBox das trilhas. As duas camadas
 * precisam concordar: e disso que depende a peca cair sobre a propria via.
 *
 * A largura e o menor entre a largura disponivel e a ALTURA da janela
 * convertida em largura pela propria proporcao. Assim a placa ocupa a tela
 * inteira sem nunca passar da dobra: ela e a pagina, nao um bloco dentro de
 * uma.
 *
 * Em `width` e nao em `height` de proposito: com a altura fixada, uma janela
 * estreita faria o `max-width` cortar a largura sem a altura acompanhar, a
 * proporcao quebraria, e as pecas sairiam de cima das proprias vias — o SVG e
 * as pecas so coincidem enquanto os dois concordam em 30/24.
 */
export default function PlacaMae({ dados, aoAbrir }: { dados: DadosDaPlaca; aoAbrir: (secao: Secao) => void }) {
  return (
    <div
      className="relative aspect-[34/19] w-[min(100%,calc((100svh_-_2.4vmin)*34/19))] rounded-[0.8cqw] shadow-[0_2cqw_6cqw_-1.5cqw_rgba(2,6,23,0.55)]"
      style={{ containerType: "inline-size" }}
    >
      {/* A ordem e a da fabricacao: fibra, cobre, dissipador, componente. */}
      <Substrato />
      <Trilhas />
      <Ornamentos />
      <Discretos />
      <Pinagem />
      {PECAS.map((peca) => (
        <Parte key={peca.id} peca={peca} dados={dados} aoAbrir={aoAbrir} />
      ))}
    </div>
  )
}
