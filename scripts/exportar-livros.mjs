#!/usr/bin/env node
/**
 * Exporta a biblioteca do Apple Books para `lib/livros-apple.json`.
 *
 * Roda na MAQUINA, nunca no CI: o banco e um arquivo local do app, e o GitHub
 * Actions nao tem — nem deveria ter — acesso a ele. Por isso o site nao se
 * atualiza sozinho quando voce termina um livro; o que atualiza e rodar isto
 * e commitar.
 *
 *   node scripts/exportar-livros.mjs
 *
 * O que ele NAO decide: se o livro foi lido. O Apple Books nao registra isso
 * de forma confiavel — numa biblioteca de 157 titulos, exatamente 1 estava
 * marcado como `ZISFINISHED`. O que existe e `ZREADINGPROGRESS`, e progresso
 * nao e conclusao: quem para na pagina 300 de 320 nao terminou o livro, e
 * quem le a introducao de um classico que ja conhecia pode ter terminado com
 * 40%.
 *
 * Entao este arquivo e so o que a maquina sabe. O julgamento mora em
 * `lib/livros.ts`, escrito a mao, e o export NUNCA o sobrescreve.
 */

import { execFileSync } from "node:child_process"
import { copyFileSync, mkdtempSync, writeFileSync } from "node:fs"
import { glob } from "node:fs/promises"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..")
const SAIDA = join(RAIZ, "lib", "livros-apple.json")

/** Fora da conta: livro que nunca foi aberto e compra, nao leitura. */
const PROGRESSO_MINIMO = 0.01

/** Separador de campo. Pipe triplo nao aparece em titulo nem em nome de autor. */
const SEPARADOR = "|||"

async function acharBanco() {
  const padrao = join(
    process.env.HOME,
    "Library/Containers/com.apple.iBooksX/Data/Documents/BKLibrary/BKLibrary-*.sqlite",
  )
  for await (const caminho of glob(padrao)) return caminho
  throw new Error(
    `Banco do Apple Books nao encontrado em ${padrao}.\n` +
      `Se o app nunca foi aberto nesta maquina, nao ha o que exportar.`,
  )
}

/**
 * Copia antes de ler.
 *
 * O app mantem o banco aberto, e o `.sqlite` e so uma das tres partes (ha
 * `-wal` e `-shm`): ler o arquivo vivo pode pegar um estado que nao e nem o
 * antes nem o depois de uma escrita dele.
 */
function lerBanco(origem) {
  const temporario = join(mkdtempSync(join(tmpdir(), "livros-")), "bk.sqlite")
  copyFileSync(origem, temporario)

  /*
    `ZLASTOPENDATE` conta segundos desde 2001-01-01, a epoca de referencia do
    Core Data, e nao desde 1970 — somar 978307200 traz para a epoca Unix. Sem
    isso todo livro apareceria aberto em 2001.
  */
  const consulta = `
    SELECT ZTITLE, ZAUTHOR, ZREADINGPROGRESS, ZISFINISHED,
           strftime('%Y-%m-%d', ZLASTOPENDATE + 978307200, 'unixepoch')
    FROM ZBKLIBRARYASSET
    WHERE ZREADINGPROGRESS > ${PROGRESSO_MINIMO} AND ZTITLE IS NOT NULL
    ORDER BY ZLASTOPENDATE DESC;
  `

  const bruto = execFileSync("sqlite3", ["-separator", SEPARADOR, temporario, consulta], {
    encoding: "utf8",
  })

  return bruto
    .split("\n")
    .filter(Boolean)
    .map((linha) => {
      const [titulo, autor, progresso, finalizado, aberto] = linha.split(SEPARADOR)
      return {
        id: identificador(titulo),
        titulo: titulo.trim(),
        autor: (autor || "").trim() || null,
        progresso: Math.round(Number(progresso) * 100) / 100,
        finalizadoNoApp: finalizado === "1",
        abertoEm: aberto || null,
      }
    })
}

/** Identificador estavel: e por ele que `lib/livros.ts` marca um livro. */
function identificador(titulo) {
  return titulo
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48)
}

const banco = await acharBanco()
const livros = lerBanco(banco)

writeFileSync(
  SAIDA,
  `${JSON.stringify(
    {
      _comentario:
        "Gerado por scripts/exportar-livros.mjs a partir do Apple Books local. " +
        "Nao edite a mao: o julgamento de lido/publicado mora em lib/livros.ts.",
      exportadoEm: new Date().toISOString().slice(0, 10),
      livros,
    },
    null,
    2,
  )}\n`,
)

console.log(`${livros.length} livros com progresso exportados para lib/livros-apple.json`)
console.log(`Fonte: ${banco}`)
