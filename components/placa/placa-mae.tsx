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
        A placa fisica so cresce ALEM da area de pecas quando ha largura
        sobrando de verdade — acima de 2.2:1 de proporcao de tela.

        Abaixo disso ela e 34/19, identica ao que era antes da extensao
        existir, e isso nao e conservadorismo: em 16:9 a extensao rende 1.5
        unidade de cada lado, invisivel na pratica, enquanto a placa mais larga
        rouba altura e deixa os COMPONENTES menores. Custo sem contrapartida.

        Acima de 2.2:1 o teto de 2.4 e quem manda: a placa para e sobra
        bancada, que e o enquadramento. Sem teto ela ia ate a borda da tela e
        deixava de ser um objeto pousado numa superficie — canto arredondado
        rente ao limite do navegador nao e canto de nada.
      */
      /*
        A moldura em `cqh` — percentual da ALTURA da placa — e nao em px nem
        vmin.

        Ela era desenhada dentro do SVG, em unidades da grade, e virou CSS
        quando a placa fisica passou a carrega-la. Na traducao os numeros se
        perderam: `rx 0.9` de 19 de altura e 4.74% da altura, e virou `0.9vmin`,
        que em 757px de janela da 7px no lugar de 34. A borda de `0.12`
        (0.63%) virou 1px no lugar de 4.5. A moldura ficou cinco vezes mais
        quadrada e quatro vezes mais fina — visivel a olho nu, e foi notada.

        Os decimais abaixo sao exatamente os valores antigos convertidos:
        0.9/19, 0.12/19, 0.55/19, 0.6/19, 0.1/19. `container-type: size` e o
        que faz `cqh` existir aqui.
      */
      /*
        A ALTURA e limitada pelos dois eixos, nao so pela janela.

        A area de pecas abaixo e `aspect-[34/19] h-full`: ela deriva a largura
        da altura da placa. Se a altura sobrevivesse inteira numa janela
        estreita, essa largura passaria da placa e o `overflow-hidden` comia o
        que sobrasse — as pecas das pontas, que e onde moram o REAR_IO e o
        ATX_24P. Capar a altura pela largura disponivel faz a area caber por
        construcao, e nao por aviso.
      */
      className="relative aspect-[34/19] h-[min(calc(100svh_-_2.4vmin),calc((100vw_-_2.4vmin)*19/34))] w-auto overflow-hidden rounded-[4.74cqh] shadow-[0_3.6cqh_10.7cqh_-2.7cqh_rgba(2,6,23,0.55)] [@media(min-aspect-ratio:22/10)]:w-[min(100%,calc((100svh_-_2.4vmin)*2.4))]"
      style={{ containerType: "size" }}
    >
      <Extensao />

      {/* O anel de massa rente ao corte, agora na borda da placa fisica. */}
      {/*
        A borda da placa e sobreposta, nao `border` no container.

        `border` entra no box model e come por dentro: com 0.63cqh de cada
        lado, a area de pecas caiu de 1322 para 1306px numa janela de 1440 —
        os componentes 1.2% menores, de graca. Antes da moldura virar CSS ela
        era um `<rect>` dentro do SVG e nao tirava espaco de ninguem. Desenhada
        por cima, volta a nao tirar.
      */}
      <div className="pointer-events-none absolute inset-0 rounded-[4.74cqh] border-[0.63cqh] border-areia-200 dark:border-navy-700" />

      {/* O anel de massa rente ao corte, agora na borda da placa fisica. */}
      <div className="pointer-events-none absolute inset-[2.89cqh] rounded-[3.16cqh] border-[0.53cqh] border-amber-600/30 dark:border-amber-300/25" />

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
