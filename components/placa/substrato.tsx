import { GRADE, MARCAS } from "@/lib/placa"

/**
 * O substrato: a placa nua, antes de qualquer componente.
 *
 * Fundo, hachura, mascara de solda e borda NAO estao mais aqui: subiram para
 * `extensao.tsx` e para a moldura em `placa-mae.tsx`, porque desde que a placa
 * fisica passou a ser maior que a area de pecas, eles sao da PLACA e nao da
 * area. Aqui ficam so as marcas que pertencem ao miolo.
 *
 * Separado de `trilhas.tsx` porque sao materiais diferentes — aqui e furo e
 * serigrafia; la e cobre. Juntos passavam de 300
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
