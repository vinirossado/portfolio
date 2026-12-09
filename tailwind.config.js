/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
    "*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        /*
          Paleta tirada da foto do Hero, e nao escolhida no abstrato.

          A foto e uma praca a noite: ceu azul-profundo e luzes de poste em
          ambar. O tema escuro do site ja era azul -> laranja, entao a imagem e
          a paleta — isso nao foi planejado, foi notado depois.

          `navy` substitui `slate` nos FUNDOS do tema escuro. O slate do
          Tailwind e cinza-azulado dessaturado; ao lado de uma foto de ceu
          noturno ele le como cinza sujo. O navy tem o mesmo papel com o croma
          que a foto tem.

          `areia` substitui `blue-50` nas faixas claras. O blue-50 e frio e
          saturado; o off-white quente conversa com a luz dos postes e evita
          que o tema claro pareca um site diferente do escuro.

          NAO mexe em texto: `text-slate-*` continua slate de proposito, porque
          texto quer neutro, nao tom.
        */
        /*
          Os passos entre 900/800 (e entre branco/areia-50) foram ABERTOS numa
          segunda rodada. A primeira versao usava #111b31 e #faf8f4, e a pagina
          perdeu o ritmo: as secoes alternadas viraram uma faixa so.

          Medido em razao de contraste entre as duas faixas:
            slate-900 / slate-800   1.220   <- o ritmo original
            navy-900  / #111b31     1.091   <- achatado demais
            navy-900  / #172540     1.225   <- de volta ao original
            branco    / blue-50     1.088
            branco    / #faf8f4     1.061   <- quase invisivel
            branco    / #f6f3ec     1.108

          Off-white quente engana: no mesmo nivel de luminancia ele le como
          "branco" mais do que um off-white frio, porque o olho atribui o desvio
          a temperatura da luz e nao a uma troca de superficie. Por isso a faixa
          clara precisou descer MAIS que o blue-50 que ela substituiu, e nao o
          mesmo tanto.
        */
        navy: {
          600: "#2c4269",
          700: "#223357",
          800: "#172540",
          900: "#0a1222",
          950: "#060c18",
        },
        areia: {
          50: "#f6f3ec",
          100: "#ece5d7",
          200: "#ddd2bb",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          border: "hsl(var(--sidebar-border))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: 0 },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: 0 },
        },
        /*
          O pulso que viaja pela trilha da placa (/placa).

          Anda em `stroke-dashoffset` e NAO em `offset-path`/`animateMotion`:
          o path ja esta desenhado, entao mover o tracejado custa so composicao
          e nao exige um segundo elemento por trilha. O `pathLength={100}` no
          <path> normaliza o comprimento, entao todas as trilhas levam o mesmo
          tempo independente de serem longas ou curtas.
        */
        sinal: {
          from: { strokeDashoffset: "0" },
          to: { strokeDashoffset: "-100" },
        },
        /* O LED de power respirando. Amplitude baixa de proposito: LED de placa
           pisca discreto, nao pulsa como notificacao. */
        respiro: {
          "0%, 100%": { opacity: "0.55" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        sinal: "sinal 2.4s linear infinite",
        respiro: "respiro 2.8s ease-in-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}

