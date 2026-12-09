import { BARRAMENTOS, GRADE, rotasDoBarramento } from "@/lib/placa-geometria"
import { atraso, pontosDoPath } from "@/lib/trilha"

/**
 * A camada de cobre: substrato, serigrafia e as trilhas com o pulso.
 *
 * Tudo aqui e decorativo, e por isso o `<svg>` inteiro e `aria-hidden`. Quem
 * precisa ser lido e clicado sao as PECAS, que sao HTML por cima — e nao
 * `foreignObject` dentro deste SVG. A troca compra foco de teclado nativo,
 * ordem de tabulacao, hover do Tailwind e texto que quebra linha; um board
 * inteiramente em SVG custaria os quatro.
 *
 * O `viewBox` e a grade em unidades. O container usa `aspect-[30/24]`, entao o
 * SVG e as pecas posicionadas em porcentagem caem exatamente no mesmo lugar sem
 * ninguem converter nada.
 */

/* Furos de fixacao onde o padrao ATX os coloca: bordas e meio. */
const FUROS = [
  { x: 0.5, y: 0.5 },
  { x: 9.6, y: 0.5 },
  { x: 33.5, y: 0.5 },
  { x: 0.5, y: 12.4 },
  { x: 17.2, y: 12.3 },
  { x: 0.5, y: 18.5 },
  { x: 17.2, y: 18.5 },
  { x: 33.5, y: 18.5 },
]

/* Cruzes de alinhamento. Servem a maquina de montagem, nao ao olho — e e
   justamente por serem inuteis aqui que elas fazem a placa parecer real. */
const FIDUCIAIS = [
  { x: 7.4, y: 12.3 },
  { x: 28.2, y: 10.4 },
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
      <defs>
        {/* Enchimento de cobre: a textura de pontos que uma area sem trilha tem. */}
        <pattern id="placa-pour" width="0.5" height="0.5" patternUnits="userSpaceOnUse">
          <circle cx="0.25" cy="0.25" r="0.06" className="fill-amber-700/20 dark:fill-amber-300/20" />
        </pattern>
      </defs>

      {/* Substrato */}
      <rect
        x="0.15"
        y="0.15"
        width={GRADE.largura - 0.3}
        height={GRADE.altura - 0.3}
        rx="0.9"
        className="fill-areia-100 stroke-areia-200 dark:fill-navy-950 dark:stroke-navy-700"
        strokeWidth="0.12"
      />
      <rect
        x="0.15"
        y="0.15"
        width={GRADE.largura - 0.3}
        height={GRADE.altura - 0.3}
        rx="0.9"
        fill="url(#placa-pour)"
      />
      {/* Trilho da borda: o anel de massa que toda placa tem rente ao corte. */}
      <rect
        x="0.55"
        y="0.55"
        width={GRADE.largura - 1.1}
        height={GRADE.altura - 1.1}
        rx="0.6"
        fill="none"
        className="stroke-amber-600/25 dark:stroke-amber-300/20"
        strokeWidth="0.1"
      />

      {FUROS.map((f) => (
        <g key={`${f.x}-${f.y}`}>
          <circle cx={f.x} cy={f.y} r="0.34" className="fill-amber-600/30 dark:fill-amber-300/25" />
          <circle cx={f.x} cy={f.y} r="0.2" className="fill-areia-50 dark:fill-navy-900" />
        </g>
      ))}

      {FIDUCIAIS.map((f) => (
        <g key={`${f.x}-${f.y}`} className="stroke-amber-700/35 dark:stroke-amber-200/30" strokeWidth="0.08">
          <line x1={f.x - 0.25} y1={f.y} x2={f.x + 0.25} y2={f.y} />
          <line x1={f.x} y1={f.y - 0.25} x2={f.x} y2={f.y + 0.25} />
        </g>
      ))}

      {/* Trilhas: a base sempre visivel, e o pulso por cima dela. */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {rotas.map((r) => (
          <path
            key={`base-${r.id}`}
            d={r.d}
            className="stroke-amber-700/35 dark:stroke-amber-300/25"
            strokeWidth="0.14"
          />
        ))}
        {rotas.map((r) => (
          <path
            key={`pulso-${r.id}`}
            d={r.d}
            pathLength={PASSO_DO_PULSO}
            strokeDasharray="7 93"
            strokeWidth="0.2"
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
              r="0.17"
              className="fill-amber-600/70 stroke-areia-100 dark:fill-amber-300/60 dark:stroke-navy-950"
              strokeWidth="0.06"
            />
          ))
        })}
      </g>

      {/* Serigrafia. Em placa de verdade isto e o que sobra de espaco vazio. */}
      <g className="fill-amber-800/45 font-mono dark:fill-amber-200/35" style={{ fontSize: "0.42px" }}>
        <text x="1" y="12.6">VR-MB · REV 2.0</text>
        <text x="1" y="18.9">MADE IN BILLUND, DK</text>
        <text x="16.9" y="13.9">PCH</text>
        <text x="28.2" y="11.6">FP_AUDIO</text>
        <text x="6.3" y="4">VR / 2017</text>
      </g>
    </svg>
  )
}
