import { discretos } from "@/lib/discretos"
import { GRADE_LARGA, MARCAS_DA_EXTENSAO } from "@/lib/placa"
import { celulasDaExtensao } from "@/lib/placa-geometria"
import { FORMAS } from "@/components/placa/discretos"

/**
 * A placa que sobra dos lados da area de pecas.
 *
 * As 12 pecas ocupam um retangulo de 34x19. Numa tela de 3.6:1 isso e 44% da
 * largura, e os outros 56% eram superficie vazia. Aqui eles viram PLACA: a
 * mesma hachura, furos de fixacao, serigrafia e componentes discretos — que e
 * exatamente o que uma E-ATX tem nas areas esparsas.
 *
 * `preserveAspectRatio="xMidYMid slice"` e o truque que dispensa medir
 * qualquer coisa em JS: o SVG cobre o container e corta o excesso nas
 * laterais, e como a `viewBox` tem 19 de altura — a mesma da area de pecas —
 * a escala vertical e identica nos dois. A hachura daqui tem o mesmo tamanho
 * da hachura de la por construcao, nao por ajuste.
 *
 * Consequencia que vale dizer: em tela estreita quase nada disto aparece, e
 * esta certo. Nao ha sobra para preencher.
 */

/* Densidade 5 e nao 3: ver o comentario de bytes em `celulasDaExtensao`. */
const DISCRETOS = discretos(celulasDaExtensao(), 5)

export default function Extensao() {
  return (
    <svg
      viewBox={`0 0 ${GRADE_LARGA.largura} ${GRADE_LARGA.altura}`}
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id="placa-hachura-larga"
          width="1.1"
          height="1.1"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="1.1"
            className="stroke-amber-700/20 dark:stroke-amber-300/15"
            strokeWidth="0.07"
          />
          <line
            x1="0"
            y1="0"
            x2="1.1"
            y2="0"
            className="stroke-amber-700/20 dark:stroke-amber-300/15"
            strokeWidth="0.07"
          />
        </pattern>

        <linearGradient id="placa-mascara-larga" x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0%" stopColor="white" stopOpacity="0.07" />
          <stop offset="45%" stopColor="white" stopOpacity="0.015" />
          <stop offset="100%" stopColor="black" stopOpacity="0.06" />
        </linearGradient>
      </defs>

      <rect
        width={GRADE_LARGA.largura}
        height={GRADE_LARGA.altura}
        className="fill-areia-100 dark:fill-navy-950"
      />
      <rect width={GRADE_LARGA.largura} height={GRADE_LARGA.altura} fill="url(#placa-hachura-larga)" />
      <rect width={GRADE_LARGA.largura} height={GRADE_LARGA.altura} fill="url(#placa-mascara-larga)" />

      {MARCAS_DA_EXTENSAO.filter((m) => m.tipo === "furo").map((m) => (
        <g key={m.id}>
          <circle
            cx={m.x + m.w / 2}
            cy={m.y + m.h / 2}
            r="0.34"
            className="fill-amber-600/30 dark:fill-amber-300/25"
          />
          <circle
            cx={m.x + m.w / 2}
            cy={m.y + m.h / 2}
            r="0.2"
            className="fill-areia-50 dark:fill-navy-900"
          />
        </g>
      ))}

      <g className="fill-amber-800/45 font-mono dark:fill-amber-200/35" style={{ fontSize: "0.42px" }}>
        {MARCAS_DA_EXTENSAO.filter((m) => m.tipo === "texto").map((m) => (
          <text key={m.id} x={m.x} y={m.y + m.h * 0.6}>
            {m.texto}
          </text>
        ))}
      </g>

      {DISCRETOS.map((d) => {
        const Forma = FORMAS[d.tipo]
        const giro = d.horizontal || d.tipo === "C" ? 0 : 90
        return (
          <g key={d.codigo + d.x + d.y}>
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
      })}
    </svg>
  )
}
