"use client"

import { createContext, useContext, useState, type ReactNode } from "react"

import type { LinguagemTerminal } from "@/lib/terminal-snippets"

/**
 * Qual linguagem o console esta mostrando — compartilhada entre o modulo e o
 * painel.
 *
 * Existe por causa de um defeito concreto: o modulo com C# selecionado abria o
 * painel em F#. O controle que abre e um MAXIMIZAR, e maximizar promete "a
 * mesma coisa, maior" — trocar o arquivo no caminho e quebrar essa promessa.
 *
 * Contexto e nao prop porque os dois consumidores estao em sub-arvores
 * diferentes: o modulo desce por `PlacaMae` → `Parte` → corpo, e o painel e
 * irmao da placa, montado direto por `Vista`. Passar por prop obrigaria
 * `PlacaMae`, `Parte` e `Painel` — tres componentes que nao tem nada a ver com
 * isto — a repassar um valor que nao usam. E o mesmo desenho que
 * `theme-provider` e `language-provider` ja usam aqui.
 *
 * O estado mora no provider e nao em cada ponta porque a escolha e UMA: trocar
 * a aba no painel e voltar para a placa tem de deixar a placa no que voce
 * escolheu.
 */

type EstadoDoConsole = {
  linguagem: LinguagemTerminal
  setLinguagem: (linguagem: LinguagemTerminal) => void
}

/* F# e o default porque e o que o portfolio quer mostrar: o C# qualquer vaga
   de .NET ja pressupoe. */
const PADRAO: LinguagemTerminal = "fsharp"

const Contexto = createContext<EstadoDoConsole>({ linguagem: PADRAO, setLinguagem: () => {} })

export function ProvedorDoConsole({ children }: { children: ReactNode }) {
  const [linguagem, setLinguagem] = useState<LinguagemTerminal>(PADRAO)
  return <Contexto.Provider value={{ linguagem, setLinguagem }}>{children}</Contexto.Provider>
}

export const useLinguagemDoConsole = () => useContext(Contexto)

/**
 * As abas, na ordem em que as duas telas as mostram.
 *
 * Aqui e nao em cada componente: o painel diz, em comentario, que suas abas
 * sao "as mesmas do modulo, na mesma ordem". Duas listas identicas escritas em
 * dois arquivos deixam essa frase virar mentira em silencio no dia em que uma
 * terceira linguagem entrar so de um lado.
 */
export const ABAS_DO_CONSOLE: ReadonlyArray<{ id: LinguagemTerminal; rotulo: string }> = [
  { id: "csharp", rotulo: "C#" },
  { id: "fsharp", rotulo: "F#" },
]
