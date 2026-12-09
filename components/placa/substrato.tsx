import { GRADE } from "@/lib/placa"
import { celulasLivres } from "@/lib/placa-geometria"

/**
 * O substrato: a placa nua, antes de qualquer componente.
 *
 * Separado de `trilhas.tsx` porque sao materiais diferentes — aqui e fibra de
 * vidro, mascara de solda e serigrafia; la e cobre. Juntos passavam de 300
 * linhas e o arquivo nao tinha uma responsabilidade so (regra 01).
 *
 * Decorativo inteiro, entao `aria-hidden`.
 */

/* Furos de fixacao onde o padrao ATX os coloca: bordas e meio. */
const FUROS = [
  { x: 0.5, y: 0.5 },
  { x: 9.6, y: 0.5 },
  { x: 33.5, y: 0.5 },
  { x: 0.5, y: 12.4 },
  { x: 21.1, y: 12.3 },
  { x: 0.5, y: 18.5 },
  { x: 21.1, y: 18.6 },
  { x: 33.5, y: 18.5 },
]

/* Cruzes de alinhamento. Servem a maquina de montagem, nao ao olho — e e
   justamente por serem inuteis aqui que elas fazem a placa parecer real. */
const FIDUCIAIS = [
  { x: 7.4, y: 12.4 },
  { x: 29.2, y: 10.6 },
]

/*
  Designadores de referencia. Placa de verdade e coberta deles em todo espaco
  vago, e e esse ruido impresso que separa "fabricada" de "desenhada".

  As letras nao sao decorativas: R e resistor, C capacitor, L indutor, U
  circuito integrado, J conector, D diodo. Usar a letra certa para a forma
  errada seria o tipo de detalhe que quem reconhece a placa percebe.
*/
const PREFIXOS = ["R", "C", "U", "J", "L", "D"]

/** Determinismo obrigatorio: o site e `output: 'export'` e rehidrata. */
function designador(i: number) {
  let h = 2166136261
  for (const c of `ref${i}`) {
    h ^= c.charCodeAt(0)
    h = Math.imul(h, 16777619)
  }
  const n = (Math.abs(h) % 180) + 1
  return `${PREFIXOS[i % PREFIXOS.length]}${n}`
}

/*
  Uma a cada sete celulas livres: todas seria sopa, poucas seria enfeite.

  O recorte da borda e separado porque `celulasLivres` responde sobre PECAS, e
  a borda nao e peca: a primeira celula cai a 0.5 do corte da placa, e o texto
  saia cortado pelo trilho de massa.
*/
const MARCACOES = celulasLivres(undefined, undefined, 1, 0.6).filter(
  (c, i) =>
    i % 7 === 0 &&
    c.x > 1.4 &&
    c.x < GRADE.largura - 1.4 &&
    c.y > 1.2 &&
    c.y < GRADE.altura - 1.2,
)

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

      <g className="fill-amber-800/35 font-mono dark:fill-amber-200/25" style={{ fontSize: "0.3px" }}>
        {MARCACOES.map((celula, i) => (
          <text key={`${celula.x}-${celula.y}`} x={celula.x} y={celula.y} textAnchor="middle">
            {designador(i)}
          </text>
        ))}
      </g>

      <g className="fill-amber-800/45 font-mono dark:fill-amber-200/35" style={{ fontSize: "0.42px" }}>
        <text x="1" y="12.5">VR-MB · REV 2.0</text>
        <text x="6.4" y="6.7">PCH</text>
        <text x="27.7" y="12.5">FP_AUDIO</text>
      </g>
    </svg>
  )
}
