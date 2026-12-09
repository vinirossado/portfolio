"use client"

import CodeTerminal from "@/components/code-terminal"
import { useLanguage } from "@/components/language-provider"
import { Folha } from "@/components/placa/paineis/base"
import { anosDeExperiencia, EMPRESA_ATUAL } from "@/lib/career"
import { criarSnippets } from "@/lib/terminal-snippets"

/**
 * O terminal inteiro, com as duas abas e a digitacao.
 *
 * Este e o unico painel que NAO redesenha nada: `CodeTerminal` ja e um
 * terminal, e um terminal ja e a estetica da placa. Redesenha-lo em formato de
 * datasheet seria desfazer o que ele e para fazer parecer o que ele ja parece.
 *
 * Os snippets sao montados aqui com os mesmos argumentos do Hero. Nao e copia:
 * `criarSnippets` e a fonte, e os dois chamadores passam nome, cargo, empresa
 * e anos — que vem de `lib/career.ts` e do proprio idioma.
 */
export default function PainelTerminal() {
  const { t } = useLanguage()

  const snippets = criarSnippets({
    nome: "Vinicius Rossado",
    cargo: t("seniorEngineer"),
    empresa: EMPRESA_ATUAL.nome,
    anos: anosDeExperiencia(),
  })

  return (
    <Folha resumo={`UART0 · ${snippets.map((s) => s.arquivo).join(" · ")}`}>
      <CodeTerminal snippets={snippets} />
    </Folha>
  )
}
