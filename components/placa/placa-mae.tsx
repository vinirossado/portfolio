"use client"

import Parte from "@/components/placa/parte"
import type { DadosDaPlaca } from "@/components/placa/corpos"
import Trilhas from "@/components/placa/trilhas"
import { PECAS } from "@/lib/placa"

/**
 * A placa montada: o cobre embaixo, as pecas por cima.
 *
 * `container-type: inline-size` existe por uma razao so, e e a que faz a placa
 * parecer desenhada em vez de montada: com ele todo tamanho de fonte e
 * espacamento das pecas e em `cqw`, relativo a LARGURA DA PLACA. A placa inteira
 * escala como uma imagem, em qualquer janela, sem media query nenhuma.
 *
 * `aspect-[30/24]` e a mesma proporcao do viewBox das trilhas. As duas camadas
 * precisam concordar: e disso que depende a peca cair sobre a propria via.
 *
 * A largura e um `min()` de tres limites, e o terceiro e o que importa: a
 * ALTURA que sobra na janela, convertida em largura pela propria proporcao.
 *
 * Uma placa e uma figura. Cortada ao meio pela dobra ela deixa de ser lida como
 * um objeto so, e um indice que exige rolagem para mostrar metade dos destinos
 * nao e um indice. Entao a placa nunca passa de `100svh - 15rem`, que e o
 * cabecalho mais a folga.
 *
 * Em `width` e nao em `height` de proposito: com a altura fixada, uma janela
 * estreita faria o `max-width` cortar a largura sem a altura acompanhar, a
 * proporcao quebraria, e as pecas sairiam de cima das proprias vias — o SVG e
 * as pecas so coincidem enquanto os dois concordam em 30/24.
 */
export default function PlacaMae({ dados }: { dados: DadosDaPlaca }) {
  return (
    <div
      className="relative aspect-[30/24] w-[min(100%,1150px,calc((100svh_-_15rem)*1.25))] rounded-[0.9cqw] shadow-[0_1.5cqw_3.5cqw_-1cqw_rgba(2,6,23,0.45)]"
      style={{ containerType: "inline-size" }}
    >
      <Trilhas />
      {PECAS.map((peca) => (
        <Parte key={peca.id} peca={peca} dados={dados} />
      ))}
    </div>
  )
}
