"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useReducedMotion } from "framer-motion"

import { atrasoDe, duracaoEstimada } from "@/components/code-terminal"

/**
 * A digitacao, compartilhada entre o modulo da placa e o painel.
 *
 * O ritmo vem de `atrasoDe`, o mesmo do terminal do Hero: atraso por
 * CARACTERE com variacao, pausa estrutural em `;` `{` `}` `,` `(`, pausa maior
 * no fim da linha e uma hesitacao rara no espaco. Um intervalo fixo nao soa
 * como alguem digitando — soa como um teleprompter, e foi o que a primeira
 * versao do modulo fazia.
 *
 * `setTimeout` encadeado e nao `setInterval` justamente por isso: o proximo
 * atraso depende do caractere que acabou de sair.
 *
 * `duracaoAlvoMs` escala o ritmo inteiro para caber num orcamento de tempo,
 * preservando a forma — as pausas encolhem na mesma proporcao das teclas,
 * entao continua soando como alguem digitando, so que mais depressa. A escala
 * nunca passa de 1: o alvo e um TETO, e um texto curto nao e esticado para
 * preenche-lo.
 *
 * Comeca REVELADO e so entao recolhe. A ordem importa: o site e
 * `output: 'export'`, entao o HTML do build ja carrega o texto inteiro — sem
 * JavaScript o terminal mostra codigo em vez de uma janela vazia. A primeira
 * renderizacao do cliente bate com a do servidor, e so o efeito, que roda
 * depois da hidratacao, recolhe e anima.
 */
export function useDigitacao(texto: string, duracaoAlvoMs?: number) {
  const reduzido = useReducedMotion()
  const [revelados, setRevelados] = useState(texto.length)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const escala = duracaoAlvoMs ? Math.min(1, duracaoAlvoMs / duracaoEstimada(texto)) : 1

  const revelarTudo = useCallback(() => {
    clearTimeout(timer.current)
    setRevelados(texto.length)
  }, [texto])

  useEffect(() => {
    if (reduzido) {
      setRevelados(texto.length)
      return
    }

    let i = 0
    setRevelados(0)

    const passo = () => {
      i += 1
      setRevelados(i)
      if (i >= texto.length) return
      timer.current = setTimeout(passo, atrasoDe(texto[i], texto[i] === "\n", escala))
    }

    /* Meio segundo antes da primeira tecla: sem ele o texto ja esta correndo
       quando o olho chega, e a animacao passa despercebida. */
    timer.current = setTimeout(passo, 500)
    return () => clearTimeout(timer.current)
  }, [texto, reduzido, escala])

  return {
    linhas: texto.slice(0, revelados).split("\n"),
    digitando: revelados < texto.length,
    revelarTudo,
  }
}
