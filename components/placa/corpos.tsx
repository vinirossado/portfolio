"use client"

import type { CSSProperties, ReactNode } from "react"

import type { ApplePlaylist } from "@/lib/apple-music"
import { anosDeExperiencia, CARREIRA_INICIO, CIDADE, segmentosDaCarreira } from "@/lib/career"
import type { GithubDados } from "@/lib/github"
import type { MediumPost } from "@/lib/medium"
import { Barra, Trilho } from "@/components/placa/barras"
import { experiences } from "@/lib/experiencia"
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
    /* Sem `truncate`: numa peca estreita o rotulo quebra em duas linhas em vez
       de virar reticencias. "Professional Experie…" perde justamente a palavra
       que diz o que a peca e. */
    <span className="text-[1.05cqw] font-semibold leading-[1.15] text-slate-800 dark:text-white">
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
          {/* A mesma foto da home, e nao a do profilepic: e dela que a paleta
              do site saiu. `objectPosition` alto porque e um plano aberto com
              a figura no terco superior — recorte centralizado joga a cabeca
              contra a borda do circulo. */}
          <img
            src="/vinicius.b8a07633.webp"
            alt=""
            className="h-[7cqw] w-[7cqw] rounded-full object-cover ring-1 ring-amber-500/60"
            style={{ objectPosition: "center 25%" }}
          />
          <p className="text-[1.8cqw] font-bold leading-none tracking-tight text-slate-900 dark:text-white">
            Vinicius Rossado
          </p>
          <p className="text-[1cqw] leading-tight text-slate-600 dark:text-slate-300">{t("seniorEngineer")}</p>
          {/* A faixa de especificacao, como a serigrafia de um encapsulamento
              real: tres campos, hairline entre eles, nada de prosa. */}
          <dl className="mt-[0.2cqw] flex w-full divide-x divide-slate-400/30 text-center font-mono dark:divide-navy-600">
            {[
              ["CORE", ".NET · F#"],
              ["CLOCK", `${CARREIRA_INICIO}→`],
              ["PKG", CIDADE.toUpperCase()],
            ].map(([campo, valor]) => (
              <div key={campo} className="flex-1 px-[0.3cqw]">
                <dt className="text-[0.56cqw] uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                  {campo}
                </dt>
                <dd className="truncate text-[0.68cqw] text-amber-800/90 dark:text-amber-200/80">{valor}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  )
}

export function CorpoRam({ t }: Corpo) {
  /* O maximo normaliza as barras entre si: o que a peca comunica e o tempo
     RELATIVO de cada tecnologia, nao o valor absoluto, que ja esta no numero
     ao lado. */
  /* Dez e nao seis: a caixa larga comporta duas colunas de cinco. */
  const mostradas = skills.slice(0, 10)
  const maior = Math.max(...skills.map((s) => s.year))

  /*
    So as barras, em duas colunas. Os quatro pentes desenhados sairam.

    Eles eram a unica peca da placa que desenhava o proprio conector: o PCIE
    mostra projetos e nao um slot x16, o M.2 mostra a carreira e nao um
    conector M-key. A excecao se pagava enquanto a caixa era alta e estreita
    (5.6 x 9.6), porque ali o desenho era o que dizia "memoria" antes de
    qualquer rotulo ser lido.

    Depois da troca de lugar com o console a caixa virou larga e baixa, e nessa
    forma o desenho parou de funcionar duas vezes: deitado ele nao se parece
    com pente nenhum, e em pe ele cobrava 26% da largura para nao dizer nada
    que a serigrafia `DIMM_A1–A4` ja nao diga. Decoracao que perdeu a funcao e
    so ocupacao.

    O espaco foi para DADO: duas colunas mostram dez das dezenove skills, onde
    antes cabiam seis. A peca estampa "19 MOD" — mostrar seis fazia o numero
    parecer errado.
  */
  return (
    <div className="flex h-full flex-col gap-[0.35cqw] p-[0.6cqw]">
      <div className="flex shrink-0 items-end justify-between gap-[0.4cqw]">
        <Cabeca silk="DIMM_A1–A4" rotulo={t("skills")} />
        <Mono>{skills.length} MOD</Mono>
      </div>

      {/*
        `content-evenly` e nao `justify-evenly`: num grid quem distribui as
        LINHAS no eixo transversal e `align-content`. Com `justify-*` as dez
        barras encostam no topo e sobra vao embaixo.

        `gap-x` de 2.2cqw e nao 0.9, e o que importa nao e o numero absoluto e
        sim a RAZAO: dentro de uma linha os vaos sao de 0.4cqw, entao 0.9
        separava as colunas com pouco mais que o dobro do que separa os pedacos
        de uma mesma linha. Por proximidade o olho agrupava errado — o "9a" da
        coluna da esquerda lia como se pertencesse ao "F#" da direita. Em 2.2 a
        razao e 5.5x e a duvida nao se coloca.

        O vao saiu da coluna do VALOR (2.6 -> 1.4cqw, ver `larguraDoValor`) e
        nao da barra: era espaco que o Skills nunca usou, porque herdava a
        largura de `31%` para escrever `9a`. A barra ate CRESCE, de 4.29 para
        4.84cqw.
      */}
      <div className="grid min-h-0 flex-1 grid-cols-2 content-evenly gap-x-[2.2cqw]">
        {mostradas.map((skill) => (
          <Barra
            key={skill.nameKey}
            rotulo={t(skill.nameKey)}
            fracao={skill.year / maior}
            valor={skill.year >= 1 ? `${Math.round(skill.year)}a` : `${Math.round(skill.year * 12)}m`}
            destaque={skill.year === maior}
            /* Cabe `10a` e `11m`, que sao os maiores que estas duas formulas
               produzem — a de anos vira tres digitos no proximo aniversario de
               carreira. */
            larguraDoValor="1.4cqw"
          />
        ))}
      </div>
    </div>
  )
}

/** As letras que a peca estampa no lugar da miniatura que falta. */
const TIPO: Record<string, string> = { ios: "IOS", terminal: "CLI", web: "WEB" }

export function CorpoPcie({ t }: Corpo) {
  const tres = projects.slice(0, 3)
  return (
    <div className="flex h-full flex-col gap-[0.35cqw] p-[0.6cqw]">
      <div className="flex items-end justify-between gap-[0.6cqw]">
        <Cabeca silk="PCIE_X16_1–3" rotulo={t("projects")} />
        <Mono>
          {projects.length} {t("placaPlacas")}
        </Mono>
      </div>

      {/*
        Tres placas de expansao encaixadas. O conector dourado embaixo de cada
        uma e o que faz a forma ser reconhecivel vista de cima.

        A miniatura entra quando existe: quatro dos dez projetos tem imagem de
        verdade e os outros apontam para `/placeholder.svg`. Seis quadrados
        brancos iguais nao diriam que o projeto e assim, diriam que falta
        imagem — entao no lugar dela vai a marcacao do tipo, que e o que uma
        peca sem estampa de fabricante teria.
      */}
      <div className="flex min-h-0 flex-1 flex-col gap-[0.3cqw]">
        {tres.map((p) => (
          <div
            key={p.id}
            className="relative flex flex-1 items-center gap-[0.55cqw] rounded-[0.2cqw] border border-amber-700/35 bg-areia-50/80 px-[0.5cqw] dark:border-amber-200/25 dark:bg-navy-800/80"
          >
            {p.image.startsWith("/placeholder") ? (
              <span className="flex h-[1.9cqw] w-[1.9cqw] shrink-0 items-center justify-center rounded-[0.1cqw] border border-amber-700/25 bg-amber-500/10 font-mono text-[0.52cqw] tracking-wider text-amber-800/70 dark:border-amber-200/15 dark:bg-amber-300/10 dark:text-amber-200/60">
                {TIPO[p.kind]}
              </span>
            ) : (
              <img
                src={p.image}
                alt=""
                loading="lazy"
                className="h-[1.9cqw] w-[1.9cqw] shrink-0 rounded-[0.1cqw] border border-amber-700/20 object-cover dark:border-amber-200/15"
              />
            )}

            <span className="flex min-w-0 flex-col gap-[0.18cqw]">
              <span className="truncate text-[1.05cqw] font-semibold leading-none text-slate-800 dark:text-white">
                {t(p.titleKey)}
              </span>
              <span className="truncate font-mono text-[0.62cqw] uppercase leading-none tracking-wide text-amber-700/75 dark:text-amber-200/60">
                {p.tags.slice(0, 4).join(" · ")}
              </span>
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
  const segmentos = segmentosDaCarreira()
  const atual = segmentos[segmentos.length - 1]

  return (
    <div className="flex h-full flex-col gap-[0.35cqw] p-[0.6cqw]">
      <Cabeca silk="M.2_1 · SATA" rotulo={t("placaTrajetoria")} />

      <Trilho
        segmentos={segmentos}
        legenda={
          <>
            <span>{CARREIRA_INICIO}</span>
            <span>{Math.floor(atual.ate)}</span>
          </>
        }
      />

      <p className="truncate text-[0.95cqw] font-semibold leading-tight text-slate-800 dark:text-white">
        {atual.empresa}
      </p>
      <Mono>
        {anosDeExperiencia()} {t("years")} · {experiences.length} {t("placaPassagens")}
      </Mono>

      {/*
        O pente M.2 encaixado: dedos na ponta esquerda, parafuso de retencao na
        direita. Ele sumiu desta peca quando o corpo foi reescrito para a barra
        de carreira, e a peca ficou se chamando "M.2_1" sem ter um — o mesmo
        defeito dos designadores sem componente.

        O parafuso e o que diferencia um M.2 de um pedaco qualquer de placa, e
        quem ja perdeu um sabe disso.
      */}
      <div className="mt-auto flex items-center gap-[0.25cqw] rounded-[0.12cqw] border border-amber-700/25 bg-areia-50/70 p-[0.18cqw] dark:border-amber-200/20 dark:bg-navy-800/70">
        <span className="h-[0.6cqw] w-[1cqw] shrink-0 text-amber-600/80 dark:text-amber-300/70" style={DENTES} />
        <span className="h-[0.6cqw] flex-1 rounded-[0.06cqw] bg-slate-400/40 dark:bg-navy-600" />
        <span className="relative h-[0.56cqw] w-[0.56cqw] shrink-0 rounded-full border border-slate-500/60 bg-slate-300 dark:border-navy-400 dark:bg-navy-500">
          <span className="absolute left-1/2 top-1/2 h-[0.07cqw] w-[0.34cqw] -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-full bg-slate-600/70 dark:bg-navy-900/80" />
        </span>
      </div>

      {/* Duas portas SATA. A fenda em L nao e enfeite: e ela que impede o cabo
          de entrar de cabeca para baixo, e e por ela que a porta e
          reconhecida de cima. */}
      <div className="flex gap-[0.3cqw]">
        {[0, 1].map((i) => (
          <div
            key={i}
            className="flex h-[0.9cqw] flex-1 items-center rounded-[0.08cqw] border border-slate-400/50 bg-areia-100 px-[0.12cqw] dark:border-navy-600 dark:bg-navy-700"
          >
            <span className="h-[0.5cqw] w-full bg-slate-500/50 [clip-path:polygon(0_0,100%_0,100%_45%,32%_45%,32%_100%,0_100%)] dark:bg-navy-900/80" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function CorpoVrm({ dados, t }: Corpo) {
  const { repos, stars, forks, languages } = dados.github
  const tres = languages.slice(0, 3)
  const maior = tres[0]?.pct ?? 1

  return (
    <div className="flex h-full items-center gap-[0.9cqw] px-[0.7cqw]">
      <div className="flex min-w-0 shrink-0 basis-[38%] flex-col">
        <Cabeca silk="VRM_PWM" rotulo={t("githubActivity")} />
        <Mono>
          {repos} repos · {stars}★ · {forks}⑂
        </Mono>
      </div>

      {/* As linguagens como leitura de tensao: o que a peca faz no mundo real e
          mostrar quanto de cada trilho esta sendo entregue. */}
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-[0.18cqw]">
        {tres.map((lingua) => (
          <Barra
            key={lingua.name}
            rotulo={lingua.name}
            fracao={lingua.pct / maior}
            valor={`${Math.round(lingua.pct)}%`}
            destaque={lingua.pct === maior}
          />
        ))}
      </div>
    </div>
  )
}

export function CorpoClock({ dados, t }: Corpo) {
  const faixa = dados.playlist?.faixas[0]
  const post = dados.posts[0]

  return (
    <div className="flex h-full flex-col justify-center gap-[0.25cqw] px-[0.6cqw]">
      <div className="flex items-center gap-[0.4cqw]">
        {/* A lata do cristal: metalica, oval, com a frequencia impressa. */}
        <div className="flex h-[1.3cqw] w-[2.2cqw] shrink-0 items-center justify-center rounded-full border border-slate-400/60 bg-gradient-to-b from-areia-50 to-areia-200 font-mono text-[0.5cqw] text-slate-500 dark:border-navy-500 dark:from-navy-600 dark:to-navy-800 dark:text-slate-300">
          25M
        </div>
        <Cabeca silk="XTAL1" rotulo={t("now")} />
      </div>

      <p className="truncate font-mono text-[0.7cqw] text-slate-600 dark:text-slate-300">
        ♪ {faixa ? faixa.titulo : t("nowBuilding")}
      </p>
      <p className="truncate font-mono text-[0.7cqw] text-slate-600 dark:text-slate-300">
        ✎ {post ? post.title : t("writingFallback")}
      </p>
    </div>
  )
}
