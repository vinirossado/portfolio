import { fileURLToPath } from "node:url"
import { defineConfig } from "vitest/config"

/**
 * Os testes cobrem `lib/`, que e onde mora a logica: parsing de pagina,
 * aritmetica de data, derivacao de listas. Os componentes sao apresentacao e
 * ficam de fora — pela regra 02, "DTO, record, mapeamento declarativo sem
 * logica" nao entra na conta, e um componente que so lê `t(chave)` e desenha
 * um card e o equivalente aqui.
 */
export default defineConfig({
  resolve: {
    // o mesmo alias do tsconfig; sem isto os imports "@/lib/..." nao resolvem
    alias: { "@": fileURLToPath(new URL("./", import.meta.url)) },
  },
  test: {
    environment: "node",
    include: ["lib/**/*.test.ts", "lib/**/*.test.tsx"],
    /*
      Relogio e fuso fixos no nivel do runner, e nao em cada arquivo.

      lib/career.ts calcula anos a partir de `Date.now()`, entao um teste de
      data que usa o relogio da maquina e uma assercao sobre QUANDO ele rodou
      — passa hoje e quebra em janeiro. A regra 04 pede fixar Calendar, Locale
      e fuso; aqui o fuso vem daqui e o instante vem de `vi.setSystemTime` nos
      arquivos que precisam dele.
    */
    env: { TZ: "UTC" },
    coverage: {
      provider: "v8",
      include: ["lib/**/*.ts", "lib/**/*.tsx"],
      /*
        Fora da conta, com o motivo nomeado — isencao nao declarada e violacao
        (regra 02):
        - projetos.ts e experiencia.ts sao tabelas de dados puras; skills.tsx
          tambem e tabela, com UMA linha de logica (LINGUAGENS_GITHUB), e essa
          linha tem teste.
        - github.ts e medium.ts sao adaptadores de IO: >80% do corpo e fetch e
          mapeamento da resposta de terceiro, que se verifica por integracao.
        - terminal-snippets.ts e um template de texto sem ramo.
      */
      exclude: [
        "lib/projetos.ts",
        "lib/experiencia.ts",
        "lib/github.ts",
        "lib/medium.ts",
        "lib/terminal-snippets.ts",
      ],
      reporter: ["text", "json-summary"],
      // a regra 02 pede >= 80 nos modulos testaveis; falhar o comando e o que
      // transforma o limiar em gate em vez de enfeite no relatorio
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
})
