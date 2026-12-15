import { GRADE, MARCAS } from "@/lib/placa"

/**
 * O substrato: a placa nua, antes de qualquer componente.
 *
 * Separado de `trilhas.tsx` porque sao materiais diferentes — aqui e fibra de
 * vidro, mascara de solda e serigrafia; la e cobre. Juntos passavam de 300
 * linhas e o arquivo nao tinha uma responsabilidade so (regra 01).
 *
 * Decorativo inteiro, entao `aria-hidden`.
 */

export default function Substrato() {
  return (
    <svg
      viewBox={`0 0 ${GRADE.largura} ${GRADE.altura}`}
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <defs>
        {/*
          Enchimento de cobre em hachura cruzada. Placa moderna usa plano
          solido, mas a hachura e o que o olho reconhece como PCB — e ela
          existiu por um motivo real: plano solido empena a placa na onda de
          solda, e a hachura alivia a tensao.
        */}
        <pattern id="placa-hachura" width="1.1" height="1.1" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="1.1" className="stroke-amber-700/20 dark:stroke-amber-300/15" strokeWidth="0.07" />
          <line x1="0" y1="0" x2="1.1" y2="0" className="stroke-amber-700/20 dark:stroke-amber-300/15" strokeWidth="0.07" />
        </pattern>

        {/* Brilho da mascara de solda: a placa reflete mais perto da borda de
            cima, que e por onde a luz entra numa foto de bancada. */}
        <linearGradient id="placa-mascara" x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0%" stopColor="white" stopOpacity="0.07" />
          <stop offset="45%" stopColor="white" stopOpacity="0.015" />
          <stop offset="100%" stopColor="black" stopOpacity="0.06" />
        </linearGradient>
      </defs>

      <rect
        x="0.15"
        y="0.15"
        width={GRADE.largura - 0.3}
        height={GRADE.altura - 0.3}
        rx="0.9"
        className="fill-areia-100 stroke-areia-200 dark:fill-navy-950 dark:stroke-navy-700"
        strokeWidth="0.12"
      />
      <rect x="0.15" y="0.15" width={GRADE.largura - 0.3} height={GRADE.altura - 0.3} rx="0.9" fill="url(#placa-hachura)" />
      <rect x="0.15" y="0.15" width={GRADE.largura - 0.3} height={GRADE.altura - 0.3} rx="0.9" fill="url(#placa-mascara)" />

      {/* Trilho de massa rente ao corte da placa. */}
      <rect
        x="0.55"
        y="0.55"
        width={GRADE.largura - 1.1}
        height={GRADE.altura - 1.1}
        rx="0.6"
        fill="none"
        className="stroke-amber-600/30 dark:stroke-amber-300/25"
        strokeWidth="0.1"
      />

      {MARCAS.filter((m) => m.tipo === "furo").map((m) => (
        <g key={m.id}>
          <circle cx={m.x + m.w / 2} cy={m.y + m.h / 2} r="0.34" className="fill-amber-600/30 dark:fill-amber-300/25" />
          <circle cx={m.x + m.w / 2} cy={m.y + m.h / 2} r="0.2" className="fill-areia-50 dark:fill-navy-900" />
        </g>
      ))}

      {MARCAS.filter((m) => m.tipo === "fiducial").map((m) => {
        const cx = m.x + m.w / 2
        const cy = m.y + m.h / 2
        return (
          <g key={m.id} className="stroke-amber-700/35 dark:stroke-amber-200/30" strokeWidth="0.08">
            <line x1={cx - 0.25} y1={cy} x2={cx + 0.25} y2={cy} />
            <line x1={cx} y1={cy - 0.25} x2={cx} y2={cy + 0.25} />
          </g>
        )
      })}

      {/* A serigrafia e desenhada a partir da MESMA caixa que o censo usa para
          manter componente discreto longe dela. Antes o texto tinha coordenada
          propria aqui e a caixa nao existia em lugar nenhum — foi assim que um
          transistor nasceu em cima do "REV 2.0". */}
      <g className="fill-amber-800/45 font-mono dark:fill-amber-200/35" style={{ fontSize: "0.42px" }}>
        {MARCAS.filter((m) => m.tipo === "texto").map((m) => (
          <text key={m.id} x={m.x + 0.1} y={m.y + m.h * 0.6}>
            {m.texto}
          </text>
        ))}
      </g>
    </svg>
  )
}
