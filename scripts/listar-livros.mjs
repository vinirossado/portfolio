#!/usr/bin/env node
/**
 * Mostra a estante atual: o que o Apple Books exportou e o que esta no ar.
 *
 * Existe porque editar `lib/livros.ts` exige saber o `id` de cada livro, e o
 * id e um slug — ninguem adivinha. Depois de `npm run livros`, esta saida e
 * para copiar e colar.
 */

import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..")
const exportado = JSON.parse(readFileSync(join(RAIZ, "lib", "livros-apple.json"), "utf8"))

/* Le a ESTANTE por regex e nao por import: `lib/livros.ts` e TypeScript, e
   este script roda em node puro. O que importa aqui e quais ids aparecem, nao
   a semantica do modulo. */
const fonte = readFileSync(join(RAIZ, "lib", "livros.ts"), "utf8")
const corpo = fonte.slice(fonte.indexOf("export const ESTANTE"))
const naEstante = new Set([...corpo.matchAll(/id:\s*"([^"]+)"/g)].map((m) => m[1]))

console.log(`\nApple Books — exportado em ${exportado.exportadoEm}\n`)
for (const l of exportado.livros) {
  const marca = naEstante.has(l.id) ? "no ar" : "     "
  const pct = `${String(Math.round(l.progresso * 100)).padStart(3)}%`
  console.log(`  ${marca}  ${pct}  ${l.id.padEnd(40)}  ${l.titulo.slice(0, 40)}`)
}

console.log(`\n  ${naEstante.size} de ${exportado.livros.length} na estante.`)
console.log(`  Para publicar: adicione uma linha em ESTANTE, em lib/livros.ts\n`)
console.log(`      { id: "<id acima>", estado: "lido" },`)
console.log(`      { titulo: "Livro de papel", autor: "Alguem", estado: "lido" },\n`)
