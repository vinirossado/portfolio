import { discretos, type Discreto } from "@/lib/discretos"
import { GRADE } from "@/lib/placa"
import { celulasLivres } from "@/lib/placa-geometria"

/**
 * Os componentes discretos desenhados nos vaos.
 *
 * Antes desta camada os designadores eram rotulo sem rotulado: `R111`
 * impresso sobre nada. Agora cada letra tem o corpo que ela nomeia ao lado, e
 * o vao deixa de ser fundo decorado para virar regiao de montagem.
 *
 * Cada forma e a do componente real visto de cima, com o detalhe que o
 * identifica: a faixa de catodo do diodo, a cunha de polaridade do
 * eletrolitico, as pernas do CI. Sao esses detalhes que quem ja montou um PC
 * reconhece antes de ler qualquer rotulo.
 */

const MARCACOES = discretos(
  /*
    O recorte da borda nao e `celulasLivres` quem faz: ela responde sobre
    PECAS, e a borda nao e peca. A primeira celula cai a 0.5 do corte da placa,
    onde o componente sairia por cima do trilho de massa.
  */
  celulasLivres(undefined, undefined, 1, 0.6).filter(
    (c) => c.x > 1.4 && c.x < GRADE.largura - 1.4 && c.y > 1.2 && c.y < GRADE.altura - 1.2,
  ),
)

const CORPO = "fill-slate-500/70 dark:fill-navy-600"
const PAD = "fill-amber-600/60 dark:fill-amber-300/45"
const MARCA = "fill-areia-100/80 dark:fill-areia-100/50"

/** Resistor: corpo escuro deitado entre dois pads. */
function Resistor() {
  return (
    <>
      <rect x="-0.21" y="-0.07" width="0.1" height="0.14" className={PAD} />
      <rect x="0.11" y="-0.07" width="0.1" height="0.14" className={PAD} />
      <rect x="-0.12" y="-0.08" width="0.24" height="0.16" rx="0.02" className={CORPO} />
    </>
  )
}

/** Capacitor eletrolitico visto de cima: lata redonda com a cunha do negativo. */
function Capacitor() {
  return (
    <>
      <circle r="0.21" className="fill-slate-400/70 dark:fill-navy-500" />
      <circle r="0.16" className={CORPO} />
      <path d="M 0 -0.16 A 0.16 0.16 0 0 1 0 0.16 Z" className={MARCA} opacity="0.55" />
      <path d="M -0.1 -0.14 L 0.1 0.14" className="stroke-slate-300/60 dark:stroke-navy-400" strokeWidth="0.03" />
    </>
  )
}

/** Indutor: nucleo quadrado com o enrolamento marcado. */
function Indutor() {
  return (
    <>
      <rect x="-0.18" y="-0.16" width="0.36" height="0.32" rx="0.05" className={CORPO} />
      <path
        d="M -0.1 -0.16 L -0.1 0.16 M 0 -0.16 L 0 0.16 M 0.1 -0.16 L 0.1 0.16"
        className="stroke-slate-300/40 dark:stroke-navy-400/60"
        strokeWidth="0.03"
        fill="none"
      />
    </>
  )
}

/** Circuito integrado pequeno: corpo com pernas dos dois lados e ponto do pino 1. */
function Ci() {
  return (
    <>
      {[-0.1, 0, 0.1].map((y) => (
        <g key={y} className={PAD}>
          <rect x="-0.3" y={y - 0.025} width="0.09" height="0.05" />
          <rect x="0.21" y={y - 0.025} width="0.09" height="0.05" />
        </g>
      ))}
      <rect x="-0.22" y="-0.17" width="0.44" height="0.34" rx="0.04" className={CORPO} />
      <circle cx="-0.15" cy="-0.1" r="0.035" className={MARCA} />
    </>
  )
}

/** Header de dois pinos. */
function Header() {
  return (
    <>
      <rect x="-0.19" y="-0.12" width="0.38" height="0.24" rx="0.03" className={CORPO} />
      <rect x="-0.13" y="-0.06" width="0.1" height="0.12" className={PAD} />
      <rect x="0.03" y="-0.06" width="0.1" height="0.12" className={PAD} />
    </>
  )
}

/** Diodo: corpo com a faixa do catodo numa ponta so. */
function Diodo() {
  return (
    <>
      <rect x="-0.2" y="-0.06" width="0.09" height="0.12" className={PAD} />
      <rect x="0.11" y="-0.06" width="0.09" height="0.12" className={PAD} />
      <rect x="-0.12" y="-0.07" width="0.24" height="0.14" rx="0.02" className={CORPO} />
      <rect x="0.06" y="-0.07" width="0.05" height="0.14" className={MARCA} />
    </>
  )
}

/** Exportado para `extensao.tsx` desenhar os mesmos corpos na placa que sobra.
    Dois conjuntos de formas para o mesmo designador seria o tipo de divergencia
    que ninguem percebe ate as duas metades da placa parecerem de fabricantes
    diferentes. */
export const FORMAS = {
  R: Resistor,
  C: Capacitor,
  L: Indutor,
  U: Ci,
  J: Header,
  D: Diodo,
} as const

function Peca({ d }: { d: Discreto }) {
  const Forma = FORMAS[d.tipo]
  /* O capacitor e redondo visto de cima: girar um circulo nao faz nada, e a
     cunha de polaridade giraria sem motivo. */
  const giro = d.horizontal || d.tipo === "C" ? 0 : 90

  return (
    <g>
      <g transform={`translate(${d.x} ${d.y}) rotate(${giro})`}>
        <Forma />
      </g>
      <text
        x={d.x}
        y={d.y + 0.46}
        textAnchor="middle"
        className="fill-amber-800/40 font-mono dark:fill-amber-200/30"
        style={{ fontSize: "0.26px" }}
      >
        {d.codigo}
      </text>
    </g>
  )
}

export default function Discretos() {
  return (
    <svg
      viewBox={`0 0 ${GRADE.largura} ${GRADE.altura}`}
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      {MARCACOES.map((d) => (
        <Peca key={d.codigo + d.x + d.y} d={d} />
      ))}
    </svg>
  )
}
