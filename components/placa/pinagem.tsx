import { GRADE, PECAS, type Papel, type Peca } from "@/lib/placa"
import { caixa } from "@/lib/placa-geometria"

/**
 * A pinagem: onde cada peca encosta no cobre.
 *
 * E o que mais faltava para a placa parecer uma placa. As doze pecas tem todas
 * a mesma silhueta — retangulo arredondado com borda —, e componente de
 * verdade se distingue justamente pela FORMA DE CONTATO: um CI tem pernas nas
 * duas laterais, um slot tem dedos dourados na base, um conector tem fileira
 * de pads. Sem isso as pecas flutuam sobre o substrato em vez de estarem
 * soldadas nele.
 *
 * Desenhado em SVG por baixo das pecas (que sao HTML) e derivado do MESMO
 * footprint: nenhum corpo de peca precisou mudar para ganhar pinagem.
 */

type Contato = "soquete" | "pernas" | "dedos" | "pads"

/*
  A letra do designador segue a forma, e a forma segue a funcao: o que processa
  tem pernas, o que encaixa tem dedos, o que pluga tem pads.
*/
const CONTATO: Record<Papel, Contato> = {
  cpu: "soquete",
  vrm: "pernas",
  clock: "pernas",
  armazenamento: "pernas",
  terminal: "pernas",
  ram: "dedos",
  pcie: "dedos",
  io: "pads",
  forca: "pads",
  jumper: "pads",
  dip: "pads",
  led: "pads",
}

const OURO = "fill-amber-600/70 dark:fill-amber-300/55"
const METAL = "fill-slate-400/60 dark:fill-navy-500"

/** Quantos contatos cabem num lado, com folga nas pontas. */
const quantos = (comprimento: number, espacamento: number) =>
  Math.max(2, Math.floor((comprimento - 0.6) / espacamento))

function Pernas({ p }: { p: Peca }) {
  const b = caixa(p)
  const n = quantos(p.h, 0.52)
  const vao = (p.h - 0.6) / (n - 1)
  const saliencia = 0.17

  return (
    <g className={METAL}>
      {Array.from({ length: n }, (_, i) => {
        const y = b.y1 + 0.3 + i * vao
        return (
          <g key={i}>
            <rect x={b.x1 - saliencia} y={y - 0.055} width={saliencia} height="0.11" rx="0.03" />
            <rect x={b.x2} y={y - 0.055} width={saliencia} height="0.11" rx="0.03" />
          </g>
        )
      })}
      {/* Ponto do pino 1, do lado de FORA do encapsulamento: o corpo da peca e
          HTML e cobre o footprint inteiro, entao qualquer marca por dentro
          ficaria escondida. */}
      <circle cx={b.x1 - 0.26} cy={b.y1 - 0.18} r="0.1" className="fill-amber-600/80 dark:fill-amber-300/70" />
    </g>
  )
}

/**
 * A trava do slot: o clipe branco que prende o pente ou a placa.
 *
 * E a peca que mais identifica um slot de memoria numa foto, mais que os
 * dedos: duas travas nas pontas e um pente; uma trava numa ponta so e uma
 * placa de expansao. A diferenca entre as duas vale o `if`.
 */
function Travas({ p }: { p: Peca }) {
  const b = caixa(p)
  const pontas = p.papel === "ram" ? [b.x1 - 0.12, b.x2 - 0.2] : [b.x2 - 0.2]

  return (
    <g className="fill-areia-200 dark:fill-navy-600">
      {pontas.map((x) => (
        <g key={x}>
          <rect x={x} y={b.y2 - 0.1} width="0.32" height="0.42" rx="0.08" />
          <rect x={x + 0.1} y={b.y2 + 0.2} width="0.12" height="0.22" rx="0.05" className={METAL} />
        </g>
      ))}
    </g>
  )
}

function Dedos({ p }: { p: Peca }) {
  const b = caixa(p)
  const n = quantos(p.w, 0.3)
  const vao = (p.w - 0.6) / (n - 1)

  return (
    <g>
      <g className={OURO}>
        {Array.from({ length: n }, (_, i) => (
          <rect key={i} x={b.x1 + 0.3 + i * vao - 0.055} y={b.y2} width="0.11" height="0.22" rx="0.02" />
        ))}
      </g>
      <Travas p={p} />
    </g>
  )
}

function Pads({ p }: { p: Peca }) {
  const b = caixa(p)
  const n = quantos(p.w, 0.62)
  const vao = (p.w - 0.6) / (n - 1)

  return (
    <g>
      <g className={OURO}>
        {Array.from({ length: n }, (_, i) => (
          <rect key={i} x={b.x1 + 0.3 + i * vao - 0.08} y={b.y2 + 0.04} width="0.16" height="0.16" rx="0.04" />
        ))}
      </g>
      {/* A lingueta do conector de forca. Um 24 pinos sem ela nao trava, e
          quem ja ligou uma fonte sente a falta antes de saber o nome. */}
      {p.papel === "forca" ? (
        <rect
          x={(b.x1 + b.x2) / 2 - 0.26}
          y={b.y1 - 0.22}
          width="0.52"
          height="0.26"
          rx="0.08"
          className="fill-areia-200 dark:fill-navy-600"
        />
      ) : null}
    </g>
  )
}

function Soquete({ p }: { p: Peca }) {
  const b = caixa(p)
  const folga = 0.26

  return (
    <g>
      {/* A moldura do soquete, por fora do encapsulamento. */}
      <rect
        x={b.x1 - folga}
        y={b.y1 - folga}
        width={p.w + folga * 2}
        height={p.h + folga * 2}
        rx="0.3"
        fill="none"
        className="stroke-slate-400/70 dark:stroke-navy-500"
        strokeWidth="0.14"
      />
      {/* Marca do pino 1: o chanfro que diz de que lado o chip entra. Sem ela
          um soquete e so um quadrado. */}
      <path
        d={`M ${b.x1 - folga + 0.12} ${b.y1 + 0.52} L ${b.x1 - folga + 0.12} ${b.y1 - folga + 0.12} L ${b.x1 + 0.52} ${b.y1 - folga + 0.12}`}
        fill="none"
        className="stroke-amber-600 dark:stroke-amber-300"
        strokeWidth="0.12"
        strokeLinecap="round"
      />
      {/* A alavanca de retencao, na lateral. */}
      <rect
        x={b.x2 + folga - 0.06}
        y={b.y1 + p.h * 0.25}
        width="0.12"
        height={p.h * 0.5}
        rx="0.06"
        className={METAL}
      />
    </g>
  )
}

export default function Pinagem() {
  return (
    <svg
      viewBox={`0 0 ${GRADE.largura} ${GRADE.altura}`}
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      {PECAS.map((p) => {
        switch (CONTATO[p.papel]) {
          case "soquete":
            return <Soquete key={p.id} p={p} />
          case "pernas":
            return <Pernas key={p.id} p={p} />
          case "dedos":
            return <Dedos key={p.id} p={p} />
          case "pads":
            return <Pads key={p.id} p={p} />
        }
      })}
    </svg>
  )
}
