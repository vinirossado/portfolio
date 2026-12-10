import { GRADE, ORNAMENTOS, type Ornamento } from "@/lib/placa"
import { caixa } from "@/lib/placa-geometria"

/**
 * Os dissipadores.
 *
 * E a coisa grande que ainda faltava numa foto de placa: todo board tem pelo
 * menos dois blocos de aleta, um nos estagios de potencia e outro no chipset,
 * e eles sao o que o olho ve primeiro depois dos slots.
 *
 * Desenhados por cima das trilhas e por baixo dos discretos, que e a ordem
 * fisica: a trilha passa sob o dissipador, o componente discreto nao fica
 * debaixo dele.
 *
 * As aletas sao derivadas da largura, nao contadas a mao: mudar o footprint no
 * dado re-espaca o desenho sozinho.
 */

/** Espacamento de aleta, em unidades. Abaixo disso elas viram um borrao. */
const PASSO_DA_ALETA = 0.26

function Dissipador({ o }: { o: Ornamento }) {
  const b = caixa(o)
  const aletas = Math.max(3, Math.floor(o.w / PASSO_DA_ALETA))
  const vao = o.w / aletas

  return (
    <g>
      {/* Base do bloco. */}
      <rect
        x={b.x1}
        y={b.y1}
        width={o.w}
        height={o.h}
        rx="0.12"
        className="fill-slate-400/80 stroke-slate-500/60 dark:fill-navy-600 dark:stroke-navy-500"
        strokeWidth="0.06"
      />

      {/* Aletas: a sombra entre elas e o que da volume. */}
      <g className="stroke-slate-600/35 dark:stroke-navy-900/70" strokeWidth={vao * 0.42} strokeLinecap="butt">
        {Array.from({ length: aletas - 1 }, (_, i) => {
          const x = b.x1 + vao * (i + 1)
          return <line key={i} x1={x} y1={b.y1 + 0.12} x2={x} y2={b.y2 - 0.12} />
        })}
      </g>

      {/* Chanfro de luz na aresta de cima, para o bloco nao ler como furo. */}
      <line
        x1={b.x1 + 0.1}
        y1={b.y1 + 0.07}
        x2={b.x2 - 0.1}
        y2={b.y1 + 0.07}
        className="stroke-areia-100/50 dark:stroke-slate-300/20"
        strokeWidth="0.08"
        strokeLinecap="round"
      />

      {o.silk ? (
        <text
          x={(b.x1 + b.x2) / 2}
          y={b.y2 - 0.3}
          textAnchor="middle"
          className="fill-areia-100/70 font-mono dark:fill-areia-100/40"
          style={{ fontSize: "0.36px" }}
        >
          {o.silk}
        </text>
      ) : null}
    </g>
  )
}

export default function Ornamentos() {
  return (
    <svg
      viewBox={`0 0 ${GRADE.largura} ${GRADE.altura}`}
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      {ORNAMENTOS.map((o) => (
        <Dissipador key={o.id} o={o} />
      ))}
    </svg>
  )
}
