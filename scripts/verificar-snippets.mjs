#!/usr/bin/env node
/**
 * Compila os dois trechos que o terminal do hero exibe.
 *
 * O terminal mostra codigo com cara de codigo real, e alguem pode copiar e
 * colar. Ate agora o C# NAO compilava: `SolveComplexProblems` usava um tipo
 * `Solution` e um campo `_solutions` que nao existiam em lugar nenhum. Isso
 * passou despercebido porque nada nunca tentou compilar — o array de strings
 * e opaco para o TypeScript.
 *
 * Este script IMPORTA o modulo de verdade (nao uma copia, e nao mais uma
 * reescrita por regex), escreve os dois arquivos e roda `dotnet build` em cada
 * um. Se um deles parar de compilar, falha.
 *
 *   node scripts/verificar-snippets.mjs
 *
 * Precisa do SDK do .NET. Nao esta no GitHub Action de proposito: instalar o
 * SDK a cada deploy custaria minutos para verificar algo que so muda quando
 * alguem mexe nos snippets. Rode a mao ao editar lib/terminal-snippets.ts.
 */
import { execFileSync } from "node:child_process"
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, dirname } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..")

/*
  Importa o .ts DIRETO: o Node 22.18+/23.6+ tira as anotacoes de tipo sozinho,
  sem flag.

  Antes aqui havia cinco regex que arrancavam `export`, `interface` e `type` do
  texto e escreviam um .mjs temporario. Era um transpilador de uma linha por
  construcao de TypeScript, e envelheceu exatamente como se espera: no dia em
  que o modulo ganhou duas funcoes auxiliares com parametros anotados, o
  `const linhasDeCodigo = (s: SnippetTerminal) =>` passou inteiro pelas cinco e
  o script morreu com `SyntaxError: Unexpected token ':'` — sem ter chegado a
  compilar snippet nenhum.

  O pior nao e quebrar, e COMO: o erro acusa o arquivo temporario, numa linha
  que nao existe no repo, e nao se parece com "os regex estao incompletos".

  O modulo nao importa nada e nao usa `enum` nem `namespace`, entao o stripping
  nativo basta — ele so apaga anotacao, nunca gera codigo.
*/
const { criarSnippets } = await import(
  pathToFileURL(join(raiz, "lib/terminal-snippets.ts")).href
)

const tmp = mkdtempSync(join(tmpdir(), "snippets-"))
try {
  const snippets = criarSnippets({
    nome: "Vinicius Rossado",
    cargo: "Senior Software Engineer",
    empresa: "The LEGO Group",
    anos: 9,
  })

  const projetos = {
    csharp: {
      proj: "p.csproj",
      xml: `<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><OutputType>Library</OutputType><TargetFramework>net10.0</TargetFramework><Nullable>disable</Nullable></PropertyGroup></Project>`,
    },
    fsharp: {
      proj: "p.fsproj",
      xml: (arquivo) =>
        `<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><OutputType>Library</OutputType><TargetFramework>net10.0</TargetFramework></PropertyGroup><ItemGroup><Compile Include="${arquivo}" /></ItemGroup></Project>`,
    },
  }

  let falhou = false
  for (const s of snippets) {
    const dir = join(tmp, s.id)
    mkdirSync(dir)
    writeFileSync(join(dir, s.arquivo), s.linhas.join("\n") + "\n")
    const cfg = projetos[s.id]
    writeFileSync(
      join(dir, cfg.proj),
      typeof cfg.xml === "function" ? cfg.xml(s.arquivo) : cfg.xml,
    )
    try {
      execFileSync("dotnet", ["build", "-v", "q", "--nologo"], {
        cwd: dir,
        stdio: "pipe",
        env: { ...process.env, DOTNET_CLI_TELEMETRY_OPTOUT: "1", DOTNET_NOLOGO: "1" },
      })
      console.log(`ok    ${s.arquivo}`)
    } catch (e) {
      falhou = true
      console.error(`FALHA ${s.arquivo}`)
      console.error(String(e.stdout ?? e.message).split("\n").filter((l) => l.includes("error")).join("\n"))
    }
  }
  process.exit(falhou ? 1 : 0)
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
