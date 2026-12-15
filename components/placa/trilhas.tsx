import { BARRAMENTOS, GRADE, rotasDoBarramento } from "@/lib/placa-geometria"
import { atraso, chanfrar, paraPath, pontosDoPath, serpentina } from "@/lib/trilha"

/**
 * A camada de cobre: as trilhas dos barramentos, o pulso e as vias.
 *
 * Tudo aqui e decorativo, e por isso o `<svg>` inteiro e `aria-hidden`. Quem
 * precisa ser lido e clicado sao as PECAS, que sao HTML por cima — e nao
 * `foreignObject` dentro deste SVG. A troca compra foco de teclado nativo,
 * ordem de tabulacao, hover do Tailwind e texto que quebra linha; um board
 * inteiramente em SVG custaria os quatro.
 *
 * O `viewBox` e a grade em unidades. O container usa a mesma proporcao, entao o
 * SVG e as pecas posicionadas em porcentagem caem exatamente no mesmo lugar sem
 * ninguem converter nada.
 */

/*
  Feixes de casamento de comprimento, no vao a esquerda do socket.

  Nao ligam duas pecas desta placa, e isso e fiel e nao licenca: num board real
  a maioria das trilhas visiveis entra numa via e some para uma camada interna.
  Por isso cada feixe comeca e termina numa via — ele vai a algum lugar, so nao
  nesta camada.

  Serpenteiam porque e o que uma trilha curta de barramento paralelo faz: ela e
  alongada de proposito ate empatar o tempo de voo com a mais longa do grupo.
*/
const FEIXES = [
  { y: 9.1, de: 6.4, ate: 12.3, voltas: 6 },
  { y: 9.6, de: 6.4, ate: 12.3, voltas: 6 },
  { y: 10.1, de: 6.4, ate: 12.3, voltas: 6 },
  { y: 11.4, de: 6.4, ate: 12.3, voltas: 5 },
  { y: 11.9, de: 6.4, ate: 12.3, voltas: 5 },
]

/** O pulso leva o mesmo tempo em toda trilha porque `pathLength` normaliza. */
const PASSO_DO_PULSO = 100

export default function Trilhas() {
  const rotas = BARRAMENTOS.flatMap((b) =>
    rotasDoBarramento(b).map((d, i) => ({ id: `${b.id}-${i}`, barramento: b.id, d })),
  )

  return (
    <svg
      viewBox={`0 0 ${GRADE.largura} ${GRADE.altura}`}
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      {/* Trilhas: a base sempre visivel, e o pulso por cima dela. */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {rotas.map((r) => (
          <path
            key={`base-${r.id}`}
            d={r.d}
            className="stroke-amber-700/70 dark:stroke-amber-300/25"
            strokeWidth="0.1"
          />
        ))}
        {rotas.map((r) => (
          <path
            key={`pulso-${r.id}`}
            d={r.d}
            pathLength={PASSO_DO_PULSO}
            strokeDasharray="7 93"
            strokeWidth="0.14"
            className="animate-sinal stroke-amber-600 motion-reduce:animate-none motion-reduce:opacity-0 dark:stroke-amber-200"
            style={{ animationDelay: `${atraso(r.barramento)}s` }}
          />
        ))}
      </g>

      {/* Vias: o ponto de solda onde a trilha encosta na peca. */}
      <g>
        {rotas.flatMap((r) => {
          const pontos = pontosDoPath(r.d)
          return [pontos[0], pontos[pontos.length - 1]].map((p, i) => (
            <circle
              key={`via-${r.id}-${i}`}
              cx={p.x}
              cy={p.y}
              r="0.13"
              className="fill-amber-700/90 stroke-areia-200 dark:fill-amber-300/60 dark:stroke-navy-950"
              strokeWidth="0.06"
            />
          ))
        })}
      </g>

      {/* Os feixes serpenteados, com a via em cada ponta. */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {FEIXES.map((feixe) => (
          <path
            key={feixe.y}
            d={paraPath(
              chanfrar(
                serpentina({ x: feixe.de, y: feixe.y }, { x: feixe.ate, y: feixe.y }, {
                  voltas: feixe.voltas,
                  amplitude: 0.16,
                }),
                0.06,
              ),
            )}
            className="stroke-amber-700/60 dark:stroke-amber-300/20"
            strokeWidth="0.075"
          />
        ))}
      </g>
      <g>
        {FEIXES.flatMap((feixe) =>
          [feixe.de, feixe.ate].map((x) => (
            <circle
              key={`${feixe.y}-${x}`}
              cx={x}
              cy={feixe.y}
              r="0.12"
              className="fill-amber-700/85 stroke-areia-200 dark:fill-amber-300/50 dark:stroke-navy-950"
              strokeWidth="0.05"
            />
          )),
        )}
      </g>
    </svg>
  )
}
