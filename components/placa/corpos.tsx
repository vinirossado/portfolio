"use client"

import type { CSSProperties, ReactNode } from "react"

import type { ApplePlaylist } from "@/lib/apple-music"
import { anosDeExperiencia, EMPRESA_ATUAL } from "@/lib/career"
import type { GithubDados } from "@/lib/github"
import type { MediumPost } from "@/lib/medium"
import { projects } from "@/lib/projetos"
import { skills } from "@/lib/skills"

/**
 * O corpo das pecas de conteudo. As de borda e controle estao em
 * `corpos-io.tsx` — a divisao e por papel, nao para baixar a contagem de
 * linhas: aqui dentro tudo le dado do portfolio, lá dentro tudo age no proprio
 * site (idioma, tema, saida para links).
 *
 * TODO tamanho de fonte e espacamento esta em `cqw`, nao em `px`.
 *
 * O motivo e que a placa e um desenho em escala: ela ocupa de 1150px a
 * ~700px de largura conforme a janela, e tipografia em px faria o texto
 * crescer em relacao a peca ao encolher a tela — o rotulo transbordando de um
 * componente que ficou menor. Com `cqw` a placa inteira escala como uma
 * imagem, e o container declara `container-type: inline-size` uma vez em
 * `placa-mae.tsx`.
 */

export type DadosDaPlaca = {
  github: GithubDados
  playlist: ApplePlaylist | null
  posts: MediumPost[]
}

export type Corpo = {
  dados: DadosDaPlaca
  t: (chave: string) => string
}

/* `currentColor` nos dois padroes abaixo: assim a cor vem da classe de texto do
   elemento e acompanha o tema sem o padrao ser redeclarado por tema. */
export const PINOS: CSSProperties = {
  backgroundImage: "radial-gradient(currentColor 20%, transparent 22%)",
  backgroundSize: "0.8cqw 0.8cqw",
}

export const DENTES: CSSProperties = {
  backgroundImage:
    "repeating-linear-gradient(to right, currentColor 0 0.16cqw, transparent 0.16cqw 0.34cqw)",
}

export function Silk({ children }: { children: ReactNode }) {
  return (
    <span className="font-mono text-[0.66cqw] uppercase tracking-[0.14em] text-amber-700/70 dark:text-amber-200/50">
      {children}
    </span>
  )
}

export function Rotulo({ children }: { children: ReactNode }) {
  return (
    <span className="truncate text-[1.05cqw] font-semibold leading-tight text-slate-800 dark:text-white">
      {children}
    </span>
  )
}

export function Mono({ children }: { children: ReactNode }) {
  return <span className="font-mono text-[0.78cqw] text-amber-800/80 dark:text-amber-200/70">{children}</span>
}

/** A moldura comum: serigrafia em cima, conteudo embaixo. */
export function Cabeca({ silk, rotulo }: { silk: string; rotulo: string }) {
  return (
    <div className="flex min-w-0 flex-col">
      <Silk>{silk}</Silk>
      <Rotulo>{rotulo}</Rotulo>
    </div>
  )
}

export function CorpoCpu({ t }: Corpo) {
  return (
    <div className="relative h-full p-[0.5cqw]">
      {/* A moldura do socket, com os pinos em volta do encaixe. */}
      <div className="relative flex h-full flex-col items-center justify-center rounded-[0.3cqw] border border-dashed border-amber-600/45 p-[0.5cqw] dark:border-amber-300/30">
        <div
          className="pointer-events-none absolute inset-[0.15cqw] rounded-[0.25cqw] text-amber-700/25 dark:text-amber-200/20"
          style={PINOS}
        />
        {/* O IHS: a tampa metalica onde o nome vem gravado a laser. */}
        <div className="relative flex h-full w-full flex-col items-center justify-center gap-[0.55cqw] rounded-[0.25cqw] bg-gradient-to-br from-areia-50 to-areia-200 px-[0.8cqw] text-center shadow-inner dark:from-navy-700 dark:to-navy-900">
          <img
            src="/profilepic.jpeg"
            alt=""
            className="h-[7cqw] w-[7cqw] rounded-full object-cover ring-1 ring-amber-500/60"
          />
          <p className="text-[1.8cqw] font-bold leading-none tracking-tight text-slate-900 dark:text-white">
            Vinicius Rossado
          </p>
          <p className="text-[1cqw] leading-tight text-slate-600 dark:text-slate-300">{t("seniorEngineer")}</p>
          <p className="font-mono text-[0.66cqw] uppercase tracking-[0.18em] text-amber-700/70 dark:text-amber-200/55">
            {anosDeExperiencia()}Y · PT EN RU ET · BILLUND DK
          </p>
        </div>
      </div>
    </div>
  )
}

export function CorpoRam({ t }: Corpo) {
  const tres = skills.slice(0, 3)
  return (
    <div className="flex h-full flex-col gap-[0.4cqw] p-[0.6cqw]">
      <Cabeca silk="DIMM_A1–A4" rotulo={t("skills")} />
      <Mono>{skills.length} MOD</Mono>

      {/* Quatro pentes. Decorativos: o conteudo real da secao esta do outro
          lado do clique, aqui fica a densidade. */}
      <div className="flex min-h-0 flex-1 items-stretch gap-[0.3cqw]">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="flex flex-1 flex-col justify-evenly gap-[0.18cqw] rounded-t-[0.15cqw] border border-amber-700/30 bg-areia-50/80 p-[0.18cqw] dark:border-amber-200/20 dark:bg-navy-800/80"
          >
            {[0, 1, 2, 3, 4, 5, 6].map((c) => (
              <div key={c} className="h-[0.55cqw] rounded-[0.06cqw] bg-slate-400/40 dark:bg-navy-600" />
            ))}
            <div className="h-[0.32cqw] text-amber-600/80 dark:text-amber-300/70" style={DENTES} />
          </div>
        ))}
      </div>

      <ul className="space-y-[0.1cqw]">
        {tres.map((s) => (
          <li key={s.nameKey} className="truncate font-mono text-[0.7cqw] text-slate-600 dark:text-slate-300">
            {t(s.nameKey)}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function CorpoPcie({ t }: Corpo) {
  const tres = projects.slice(0, 3)
  return (
    <div className="flex h-full flex-col gap-[0.4cqw] p-[0.6cqw]">
      <div className="flex items-end justify-between gap-[0.6cqw]">
        <Cabeca silk="PCIE_X16_1–3" rotulo={t("projects")} />
        <Mono>{projects.length} {t("placaPlacas")}</Mono>
      </div>

      {/* Tres placas de expansao encaixadas: o conector dourado embaixo de cada
          uma e o que faz a forma ser reconhecivel de cima. */}
      <div className="flex min-h-0 flex-1 flex-col gap-[0.35cqw]">
        {tres.map((p) => (
          <div
            key={p.id}
            className="relative flex flex-1 items-center justify-between gap-[0.6cqw] rounded-[0.2cqw] border border-amber-700/35 bg-areia-50/70 px-[0.7cqw] dark:border-amber-200/25 dark:bg-navy-800/70"
          >
            <span className="truncate text-[0.95cqw] font-medium text-slate-800 dark:text-slate-100">
              {t(p.titleKey)}
            </span>
            <span className="shrink-0 font-mono text-[0.68cqw] uppercase text-amber-700/70 dark:text-amber-200/55">
              {p.tags[0]}
            </span>
            <div
              className="absolute inset-x-[1.2cqw] bottom-0 h-[0.22cqw] text-amber-600/70 dark:text-amber-300/60"
              style={DENTES}
            />
          </div>
        ))}
      </div>
    </div>
  )
}

export function CorpoArmazenamento({ t }: Corpo) {
  return (
    <div className="flex h-full flex-col gap-[0.35cqw] p-[0.6cqw]">
      <Cabeca silk="M.2_1 · SATA" rotulo={t("professionalExperience")} />

      {/* O pente M.2 deitado, com o conector na ponta esquerda. */}
      <div className="flex items-center gap-[0.25cqw] rounded-[0.12cqw] border border-amber-700/30 bg-areia-50/80 p-[0.2cqw] dark:border-amber-200/20 dark:bg-navy-800/80">
        <div className="h-[0.7cqw] w-[1.1cqw] shrink-0 text-amber-600/80 dark:text-amber-300/70" style={DENTES} />
        <div className="h-[0.7cqw] flex-1 rounded-[0.06cqw] bg-slate-400/40 dark:bg-navy-600" />
      </div>

      <p className="text-[2cqw] font-bold leading-none text-slate-900 dark:text-white">
        {anosDeExperiencia()}
        <span className="text-[0.85cqw] font-normal text-slate-500 dark:text-slate-400"> {t("years")}</span>
      </p>
      <p className="truncate text-[0.82cqw] text-slate-600 dark:text-slate-300">{EMPRESA_ATUAL.nome}</p>

      {/* Duas portas SATA, viradas de lado como numa placa de verdade. */}
      <div className="mt-auto flex gap-[0.3cqw]">
        {[0, 1].map((i) => (
          <div
            key={i}
            className="h-[0.8cqw] flex-1 rounded-[0.08cqw] border border-slate-400/50 bg-areia-100 dark:border-navy-600 dark:bg-navy-700"
          />
        ))}
      </div>
    </div>
  )
}

export function CorpoVrm({ dados, t }: Corpo) {
  const { repos, stars, forks } = dados.github
  return (
    <div className="flex h-full items-center gap-[0.7cqw] px-[0.7cqw]">
      <Cabeca silk="VRM_PWM" rotulo={t("githubActivity")} />
      <div className="ml-auto flex items-baseline gap-[0.7cqw] font-mono text-[0.86cqw] text-slate-700 dark:text-slate-200">
        <span>{repos} repos</span>
        <span className="text-amber-700 dark:text-amber-300">{stars}★</span>
        <span>{forks}⑂</span>
      </div>
      {/* Capacitores. Em placa de verdade eles ficam exatamente aqui, entre o
          socket e a borda, porque a entrega de corrente quer o caminho curto. */}
      <div className="flex shrink-0 items-center gap-[0.22cqw]">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-[1.1cqw] w-[1.1cqw] rounded-full border border-slate-400/60 bg-gradient-to-br from-areia-100 to-areia-200 dark:border-navy-600 dark:from-navy-600 dark:to-navy-800"
          />
        ))}
      </div>
    </div>
  )
}

export function CorpoClock({ dados, t }: Corpo) {
  const faixa = dados.playlist?.faixas[0]
  return (
    <div className="flex h-full flex-col justify-center gap-[0.3cqw] px-[0.6cqw]">
      <div className="flex items-center gap-[0.4cqw]">
        {/* A lata do cristal: metalica, oval, com a frequencia impressa. */}
        <div className="flex h-[1.3cqw] w-[2.2cqw] shrink-0 items-center justify-center rounded-full border border-slate-400/60 bg-gradient-to-b from-areia-50 to-areia-200 font-mono text-[0.5cqw] text-slate-500 dark:border-navy-500 dark:from-navy-600 dark:to-navy-800 dark:text-slate-300">
          25M
        </div>
        <Cabeca silk="XTAL1" rotulo={t("now")} />
      </div>
      <p className="truncate font-mono text-[0.72cqw] text-slate-600 dark:text-slate-300">
        {faixa ? `♪ ${faixa.titulo}` : t("nowBuilding")}
      </p>
    </div>
  )
}
