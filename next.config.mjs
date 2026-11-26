/**
 * Next 16. O que saiu daqui na subida da 15, e por que:
 *
 * - `eslint: { ignoreDuringBuilds }` — a chave `eslint` nao existe mais na
 *   config do Next 16 (o comando `next lint` foi removido; `next build` nao
 *   roda mais lint). Deixar a chave nao da erro, mas e uma mentira: sugere que
 *   existe um lint sendo ignorado quando nao existe lint nenhum.
 * - `experimental.webpackBuildWorker`, `parallelServerBuildTraces`,
 *   `parallelServerCompiles` — sao flags do webpack. No Next 16 o Turbopack e
 *   o bundler padrao de `next dev` E de `next build`, entao as tres nao tinham
 *   mais efeito. Este projeto nao tem config de webpack, por isso a troca de
 *   bundler nao exigiu `--webpack`.
 * - o `import('./v0-user-next.config')` dentro de try/catch, com a funcao
 *   `mergeConfig` — sobra do scaffold do v0. O arquivo nunca existiu neste
 *   repo, entao o catch engolia o erro e o merge rodava sobre `undefined`.
 */

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Site estatico: `next build` escreve o HTML pronto em `out/`, que e o que o
  // Azure Static Web Apps publica. Tudo que o site mostra e buscado no build.
  output: 'export',

  // `next/image` exige um otimizador em runtime, que um export estatico nao
  // tem. Hoje nenhum arquivo importa `next/image` — as capas vindas de fora
  // sao <img> normais — mas a flag fica para que adicionar um <Image> depois
  // nao quebre o build em silencio.
  images: {
    unoptimized: true,
  },
}

export default nextConfig
