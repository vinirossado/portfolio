/**
 * A textura de cruzinhas que aparece atras do About e do Experience.
 *
 * Existia duplicada nos dois componentes, e as duas copias tinham divergido
 * sem ninguem notar:
 *
 *   - cores diferentes   — #1E40AF no About, #1E3A8A no Experience. Os SVGs
 *                          eram byte a byte iguais no resto, entao a diferenca
 *                          foi acidente, nao decisao.
 *   - opacidades diferentes — o About tinha `opacity-5 dark:opacity-10`, o
 *                          Experience so `opacity-5`. No tema escuro um
 *                          aparecia com metade da forca do outro.
 *   - azul nos dois temas — o acento do tema escuro e ambar, entao havia uma
 *                          textura azul sob uma identidade laranja, a 5% sobre
 *                          um fundo escuro: fora da paleta E invisivel.
 *
 * A cor agora vem de `background-color`, e o desenho entra como `mask-image`.
 * Esse e o ponto da tecnica: um SVG embutido como `background-image` carrega a
 * cor dentro do proprio data URI, entao tematizar exigiria duas copias do
 * desenho — que e exatamente como as duas copias divergiram. Como mascara, o
 * SVG so diz ONDE pintar, e `bg-*` diz COM O QUE. Uma classe do Tailwind passa
 * a resolver o tema inteiro.
 */

/* Desenho: cruzinhas de 2px numa grade de 60px. `fill` preto porque a mascara
   le o canal alfa — a cor aqui e irrelevante, so a opacidade importa. Os nomes
   dos atributos estao em kebab-case (`fill-rule`), e nao camelCase como estavam
   antes: dentro de um data URI isto e SVG de verdade, nao JSX, e o navegador
   ignorava `fillRule` em silencio. */
const DESENHO =
  "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23000' fill-rule='evenodd'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/svg%3E\")"

export default function PadraoDeFundo() {
  return (
    <div
      aria-hidden="true"
      /*
        Azul no tema claro, ambar no escuro — segue o acento do site em vez de
        contradize-lo.

        As opacidades nao sao iguais de proposito: no claro a textura escurece
        um fundo claro, no escuro ela clareia um fundo escuro, e o olho nao
        percebe os dois com a mesma forca. 5,5% e 9% ficam equivalentes;
        valores iguais faziam a versao escura sumir.
      */
      className="absolute inset-0 bg-blue-800 opacity-[0.055] dark:bg-amber-400 dark:opacity-[0.09]"
      style={{
        maskImage: DESENHO,
        WebkitMaskImage: DESENHO,
        maskRepeat: "repeat",
        WebkitMaskRepeat: "repeat",
      }}
    />
  )
}
