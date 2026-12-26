import { GRADE, PECAS } from "@/lib/placa"
import type { SnippetTerminal } from "@/lib/terminal-snippets"

/**
 * A janela do console: quanto texto cabe nela, derivado do footprint da peca.
 *
 * O contrato mudou uma vez e vale registrar por que, porque a versao anterior
 * parecia mais forte e era pior.
 *
 * Ela exigia que o arquivo INTEIRO coubesse sem rolagem. Cumpriu — ao preco de
 * um corpo de 0.46cqw, que numa placa de 1746px da 8 pixels. Oito pixels nao
 * se leem, e o efeito colateral foi o relato de que "o F# nao consegue
 * finalizar": ele finalizava em 7.3s, so que ninguem conseguia VER a ultima
 * linha chegar. Um arquivo completo e ilegivel nao e melhor que um arquivo
 * legivel com rolagem; e so uma forma diferente de nao estar na tela.
 *
 * Entao agora a janela ROLA no vertical, e o que a conta garante e outra
 * coisa, em tres partes:
 *
 *   1. a largura cabe sem rolagem horizontal e sem quebra de linha, para os
 *      DOIS arquivos — rolar nos dois eixos para ler codigo e pior que rolar
 *      num, e quebrar a linha de codigo e so a terceira forma de nao caber;
 *   2. a janela mostra um PEDACO substancial de uma vez, nao uma fresta;
 *   3. a capacidade calculada bate com a medida no navegador.
 *
 * A conta mora aqui, DERIVADA de `PECAS`: escrever os numeros a mao teria o
 * mesmo valor hoje e nenhum no dia em que alguem mexer na peca.
 *
 * Tudo em `cqw` — percentual da largura da placa — porque e assim que a peca e
 * desenhada: a placa escala como uma imagem, e a conta vale em qualquer tela.
 */

/** Quanto vale uma unidade da grade, em cqw. A grade tem 34 de largura. */
const CQW_POR_UNIDADE = 100 / GRADE.largura

/**
 * O que a janela gasta antes de sobrar espaco para codigo, em cqw.
 *
 * Os tres primeiros sao classes do componente e precisam acompanha-las. O
 * cabecalho foi MEDIDO no navegador (345.3px de peca contra 299.9px de `pre`,
 * numa placa de 2361px: 45.4px = 1.923cqw) porque depende da altura de linha
 * do rotulo, que o CSS resolve e nenhuma formula aqui reproduziria com
 * honestidade.
 */
const CABECALHO_CQW = 1.954
/* 0.35 e nao 0.6, igual ao vertical: a janela e estreita e cada decimo de
   respiro lateral sai do corpo da fonte. Meio ponto de cqw devolvido as
   margens custava dois caracteres de largura util, e eram justamente os dois
   que faltavam para a linha mais longa do F# caber. */
const PADDING_X_CQW = 0.35
const PADDING_Y_CQW = 0.35

/**
 * A borda da moldura da peca, nos DOIS lados de cada eixo.
 *
 * `border` de 1px em `parte.tsx`. Em px, nao em cqw — entao este valor e o que
 * 2px valem numa placa de 1322, que foi onde se mediu. Em placa maior 2px
 * valem MENOS cqw, e a conta passa a sobrar em vez de faltar: errar para o
 * lado conservador e a escolha certa aqui, porque o outro lado e prometer
 * largura que nao existe.
 */
const BORDA_CQW = 0.151

/**
 * A calha da barra de rolagem, que sai da largura util.
 *
 * `clientWidth` ja desconta a barra, entao ela nao aparecia na medicao antiga
 * — nem na conta, porque antes a janela nao rolava. Foi a maior parte dos
 * 0.47cqw que a formula prometia a mais depois que a rolagem entrou: ela dizia
 * 56 colunas onde o navegador dava 55.
 *
 * So existe no eixo horizontal. A peca usa `overflow-y-scroll` e nao `auto`
 * justamente para esta largura ser CONSTANTE: com `auto` a barra nasce no
 * meio da digitacao, quando o conteudo passa da trigesima primeira linha, e o
 * texto salta de lado no momento em que alguem esta lendo.
 */
const BARRA_DE_ROLAGEM_CQW = 0.35

/**
 * Largura de um caractere dividida pelo tamanho da fonte, na monoespacada em
 * uso. Medido no navegador: 8.2422px de caractere para 13.6956px de fonte.
 *
 * Numero medido e nao constante tipografica: 0.6 e o valor tipico, e a fonte
 * daqui da 0.602. A diferenca e meio caractere na largura do C#, e e
 * exatamente onde a conta esta apertada.
 */
const RAZAO_DO_CARACTERE = 0.602

/**
 * Tamanho do corpo e entrelinha do codigo. Acompanham o `style` do `pre`.
 *
 * 0.57 ja foi o maior corpo em que a linha mais longa do F# (54 caracteres)
 * cabia com dois caracteres de margem — naquela epoca a largura da peca era
 * 7.0 e o corpo era o que decidia quantas colunas havia.
 *
 * Nao e mais. A peca foi para 8.0, que e o maximo que a placa comporta sem
 * empurrar a CLK a esquerda nem encostar no ATX_24P a direita, e agora quem
 * decide a largura e a GEOMETRIA: 65 colunas, contra 65 caracteres da linha
 * mais longa do C#. Subir o corpo daqui tira coluna de um arquivo que nao tem
 * nenhuma para dar, e esse limite nao se negocia com tipografia.
 *
 * Chegou a ser 0.58 por uma conta que prometia 56 colunas; o navegador dava
 * 55, porque a formula ignorava a borda da moldura e a calha da barra de
 * rolagem. Com os dois termos no lugar a conta passou a bater exatamente com a
 * medicao — 65 colunas e 31 linhas, aferidas no navegador.
 *
 * Em pixels, por altura de janela: ~9.9px numa placa de 1746 (MacBook 16"),
 * ~13.5px numa de 2361 (ultrawide). Era 0.46cqw — 8.0px no MacBook.
 */
export const FONTE_CQW = 0.57
export const ENTRELINHA = 1.4

const PECA_DO_CONSOLE = PECAS.find((p) => p.id === "terminal")
if (!PECA_DO_CONSOLE) throw new RangeError("console-janela: a peca `terminal` sumiu de PECAS")

export const JANELA = {
  larguraCqw:
    PECA_DO_CONSOLE.w * CQW_POR_UNIDADE - PADDING_X_CQW * 2 - BORDA_CQW - BARRA_DE_ROLAGEM_CQW,
  alturaCqw: PECA_DO_CONSOLE.h * CQW_POR_UNIDADE - CABECALHO_CQW - PADDING_Y_CQW * 2 - BORDA_CQW,
}

/**
 * Quantas linhas e colunas INTEIRAS a janela comporta no corpo atual.
 *
 * Arredondado para baixo, e nao fracionario, porque meia linha nao se le. A
 * conta crua da 39.77 linhas; a trigesima nona aparece inteira e a quadragesima
 * nao aparece — entao a capacidade e 39, e a comparacao e `<=` sobre um
 * inteiro.
 *
 * Fracionario era pior do que impreciso: era intestavel. Com a capacidade em
 * 39.77 nenhuma contagem de linhas pode ser IGUAL a ela, entao `<=` e `<` se
 * comportam identicamente e a fronteira nao tem dois lados. Trocar um pelo
 * outro passava na suite inteira — foi o mutante que sobreviveu.
 */
export const LINHAS_QUE_CABEM = Math.floor(JANELA.alturaCqw / (FONTE_CQW * ENTRELINHA))
export const COLUNAS_QUE_CABEM = Math.floor(JANELA.larguraCqw / (FONTE_CQW * RAZAO_DO_CARACTERE))

/**
 * Como o snippet se acomoda na janela: quanto aparece de uma vez e que eixos
 * precisam rolar.
 *
 * Conta as linhas CRUAS, com as brancas: elas ocupam altura igual, e o respiro
 * entre as declaracoes e metade do que faz F# parecer F#.
 */
export function medir(snippet: SnippetTerminal) {
  const linhas = snippet.linhas.length
  const colunas = Math.max(0, ...snippet.linhas.map((l) => l.length))

  /* Linhas DESENHADAS, nao linhas do arquivo: a janela quebra o que passa da
     largura, entao uma linha de 65 caracteres ocupa duas. Contar as do arquivo
     subestimaria a altura exatamente nos arquivos que mais precisam dela. */
  const desenhadas = snippet.linhas.reduce(
    (total, l) => total + Math.max(1, Math.ceil(l.length / COLUNAS_QUE_CABEM)),
    0,
  )

  return {
    linhas,
    colunas,
    desenhadas,
    /** Quantas linhas desenhadas se veem sem rolar. */
    linhasVisiveis: Math.min(desenhadas, LINHAS_QUE_CABEM),
    folgaDeColunas: COLUNAS_QUE_CABEM - colunas,
    rolaVertical: desenhadas > LINHAS_QUE_CABEM,
    /** Se alguma linha do arquivo nao cabe inteira e vai ser quebrada. */
    quebraLinha: colunas > COLUNAS_QUE_CABEM,
  }
}
