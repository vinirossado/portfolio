"use client"

import Parte from "@/components/placa/parte"
import type { DadosDaPlaca } from "@/components/placa/corpos"
import Discretos from "@/components/placa/discretos"
import Ornamentos from "@/components/placa/ornamentos"
import Pinagem from "@/components/placa/pinagem"
import Extensao from "@/components/placa/extensao"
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
    /*
      A PLACA FISICA: ocupa a largura disponivel e a altura que a area de pecas
      define. Ela que carrega a borda, o canto arredondado e a sombra — nao o
      SVG do substrato —, para que o corte do `slice` da extensao nunca apareca
      como aresta dura.
    */
    <div
      /*
        A largura tem TETO, e e ele que devolve a forma.

        Sem teto a placa ia ate a borda da tela em qualquer largura: deixava de
        ser um objeto pousado numa bancada e virava textura de parede, com a
        borda arredondada rente ao limite do navegador e nenhuma superficie em
        volta. O canto arredondado e a sombra so significam alguma coisa se
        houver algo em volta deles.

        2.4 e a proporcao maxima da placa fisica. Em 16:9 ela ainda quase
        preenche — min() escolhe os 100% —, mas a folga do container garante
        superficie dos dois lados. Em 32:9 o teto manda: a placa para em
        `altura x 2.4` e sobra bancada, que e o enquadramento.
      */
      className="relative h-full w-[min(100%,calc((100svh_-_6vmin)*2.4))] overflow-hidden rounded-[0.9vmin] border border-areia-200 shadow-[0_2vmin_6vmin_-1.5vmin_rgba(2,6,23,0.55)] dark:border-navy-700"
    >
      <Extensao />

      {/* O anel de massa rente ao corte, agora na borda da placa fisica. */}
      <div className="pointer-events-none absolute inset-[0.5vmin] rounded-[0.6vmin] border border-amber-600/30 dark:border-amber-300/25" />

      {/* A AREA DE PECAS: 34x19, centralizada, com a altura inteira da placa.
          Tudo que tem coordenada na `GRADE` vive aqui dentro. */}
      <div
        className="absolute left-1/2 top-0 aspect-[34/19] h-full -translate-x-1/2"
        style={{ containerType: "inline-size" }}
      >
        <Substrato />
        <Trilhas />
        <Ornamentos />
        <Discretos />
        <Pinagem />
        {PECAS.map((peca) => (
          <Parte key={peca.id} peca={peca} dados={dados} aoAbrir={aoAbrir} />
        ))}
      </div>
    </div>
  )
}
