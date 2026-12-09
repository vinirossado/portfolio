"use client"

import { Coffee, Github, Instagram, Linkedin } from "lucide-react"

import { MediumIcon } from "@/components/footer"
import { useLanguage } from "@/components/language-provider"
import { useTheme } from "@/components/theme-provider"
import { DENTES, Mono, Rotulo, Silk } from "@/components/placa/corpos"
import type { Peca } from "@/lib/placa"

/**
 * As pecas de borda e de controle: I/O traseiro, entrada de energia, DIP de
 * idioma, LED de tema e o jumper que volta para o portfolio classico.
 *
 * O que separa este arquivo de `corpos.tsx` nao e tamanho: as pecas daqui AGEM
 * (trocam idioma, trocam tema, saem para fora do site) em vez de mostrarem
 * dado. Por isso elas sao as unicas que consomem os dois providers, e e aqui
 * que a interatividade fica contida.
 *
 * `cqw` em todo tamanho, pelo mesmo motivo explicado em `corpos.tsx`.
 */

const ICONES = {
  github: Github,
  linkedin: Linkedin,
  instagram: Instagram,
} as const

export function CorpoIo({ peca, t }: { peca: Peca; t: (chave: string) => string }) {
  return (
    <div className="flex h-full flex-col gap-[0.3cqw] p-[0.5cqw]">
      <div className="flex items-end justify-between gap-[0.4cqw]">
        <div className="flex min-w-0 flex-col">
          <Silk>REAR_IO</Silk>
          <Rotulo>{t("contactMe")}</Rotulo>
        </div>
      </div>

      {/* A chapa do I/O traseiro: as portas sao os unicos links individuais da
          placa, porque sao os unicos destinos que nao tem secao propria. */}
      <div className="flex min-h-0 flex-1 items-stretch gap-[0.3cqw] rounded-[0.12cqw] bg-slate-300/50 p-[0.22cqw] dark:bg-navy-700/70">
        {(peca.portas ?? []).map((porta) => {
          const Icone = porta.icone === "medium" ? null : ICONES[porta.icone]
          return (
            <a
              key={porta.rotulo}
              href={porta.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={porta.rotulo}
              title={porta.rotulo}
              className="flex flex-1 flex-col items-center justify-center gap-[0.12cqw] rounded-[0.08cqw] border border-slate-400/60 bg-areia-50 text-slate-600 transition-colors hover:border-amber-500 hover:text-amber-700 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-500 dark:border-navy-500 dark:bg-navy-900 dark:text-slate-300 dark:hover:border-amber-300 dark:hover:text-amber-200"
            >
              {Icone ? (
                <Icone className="h-[1.15cqw] w-[1.15cqw]" />
              ) : (
                <MediumIcon size={16} className="h-[1.15cqw] w-[1.15cqw]" />
              )}
              <span className="font-mono text-[0.52cqw] uppercase tracking-wider opacity-70">
                {porta.rotulo.slice(0, 2)}
              </span>
            </a>
          )
        })}
      </div>
    </div>
  )
}

export function CorpoForca({ t }: { t: (chave: string) => string }) {
  return (
    <div className="flex h-full flex-col gap-[0.25cqw] p-[0.4cqw]">
      <Silk>ATX_24P</Silk>
      {/* 24 pinos em duas colunas, como o conector de verdade. */}
      <div className="grid min-h-0 flex-1 grid-cols-2 gap-[0.22cqw] rounded-[0.12cqw] border border-slate-400/60 bg-areia-100 p-[0.28cqw] dark:border-navy-500 dark:bg-navy-700">
        {Array.from({ length: 24 }, (_, i) => (
          <div
            key={i}
            className="rounded-[0.05cqw] border border-amber-700/25 bg-amber-500/35 dark:border-amber-200/20 dark:bg-amber-300/25"
          />
        ))}
      </div>
      <div className="flex items-center gap-[0.2cqw] text-amber-800 dark:text-amber-200">
        <Coffee className="h-[0.85cqw] w-[0.85cqw] shrink-0" />
        <span className="truncate text-[0.68cqw] font-medium leading-tight">{t("buyMeACoffee")}</span>
      </div>
    </div>
  )
}

const IDIOMAS = [
  { codigo: "pt", silk: "PT", nomeKey: "Portuguese" },
  { codigo: "en", silk: "EN", nomeKey: "English" },
  { codigo: "ru", silk: "RU", nomeKey: "Russian" },
  { codigo: "et", silk: "ET", nomeKey: "Estonian" },
] as const

export function CorpoDip() {
  const { language, setLanguage, t } = useLanguage()
  return (
    <div className="flex h-full flex-col gap-[0.2cqw] p-[0.45cqw]">
      <div className="flex items-baseline justify-between gap-[0.3cqw]">
        <Silk>SW_LANG</Silk>
        <Mono>{language.toUpperCase()}</Mono>
      </div>

      {/*
        Quatro chaves porque sao exatamente quatro idiomas. Nao e analogia
        forcada: um DIP de 4 posicoes e o componente que existe para escolher
        uma de quatro, e o site tem pt / en / ru / et.
      */}
      <div className="flex min-h-0 flex-1 gap-[0.2cqw] rounded-[0.1cqw] bg-slate-700 p-[0.22cqw] dark:bg-navy-600">
        {IDIOMAS.map((idioma) => {
          const ativo = language === idioma.codigo
          return (
            <button
              key={idioma.codigo}
              type="button"
              onClick={() => setLanguage(idioma.codigo)}
              aria-pressed={ativo}
              title={t(idioma.nomeKey)}
              className="group/sw flex flex-1 flex-col items-center gap-[0.12cqw] rounded-[0.05cqw] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-400"
            >
              <span className="sr-only">{t(idioma.nomeKey)}</span>
              <span
                className={`flex w-full flex-1 flex-col rounded-[0.05cqw] bg-slate-900/60 p-[0.05cqw] dark:bg-navy-900/70 ${
                  ativo ? "justify-start" : "justify-end"
                }`}
              >
                <span
                  className={`h-1/2 w-full rounded-[0.04cqw] transition-colors ${
                    ativo ? "bg-amber-300" : "bg-slate-400/60 group-hover/sw:bg-amber-200/60"
                  }`}
                />
              </span>
              <span className="font-mono text-[0.52cqw] text-areia-100/70">{idioma.silk}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function CorpoLed({ t }: { t: (chave: string) => string }) {
  const { theme, setTheme } = useTheme()
  const escuro = theme !== "light"

  return (
    <button
      type="button"
      onClick={() => setTheme(escuro ? "light" : "dark")}
      aria-pressed={escuro}
      className="flex h-full w-full items-center gap-[0.45cqw] px-[0.5cqw] text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-500"
    >
      {/* O LED: aceso no tema escuro, apagado no claro. */}
      <span
        className={`relative h-[1.5cqw] w-[1.5cqw] shrink-0 rounded-full border ${
          escuro
            ? "animate-respiro border-amber-200/70 bg-amber-300 shadow-[0_0_0.8cqw_rgba(252,211,77,0.75)] motion-reduce:animate-none"
            : "border-slate-400/70 bg-slate-300"
        }`}
      />
      <span className="flex min-w-0 flex-col">
        <Silk>PWR_LED</Silk>
        <Rotulo>{t("placaTema")}</Rotulo>
        <span className="font-mono text-[0.62cqw] uppercase tracking-widest text-amber-700/70 dark:text-amber-200/55">
          {escuro ? "ON" : "OFF"}
        </span>
      </span>
    </button>
  )
}

export function CorpoJumper({ t }: { t: (chave: string) => string }) {
  return (
    <div className="flex h-full items-center gap-[0.5cqw] px-[0.6cqw]">
      {/* Header de 2 pinos com o cap encaixado: o jumper esta fechado, e fechar
          este jumper e voltar para o portfolio linear. */}
      <span className="flex shrink-0 items-center gap-[0.12cqw] rounded-[0.06cqw] bg-slate-700 p-[0.18cqw] dark:bg-navy-600">
        <span className="h-[0.7cqw] w-[0.28cqw] rounded-[0.03cqw] bg-amber-300" />
        <span className="h-[0.7cqw] w-[0.28cqw] rounded-[0.03cqw] bg-amber-300" />
      </span>
      <span className="flex min-w-0 flex-col">
        <Silk>J_CLASSIC</Silk>
        <Rotulo>{t("placaClassico")}</Rotulo>
      </span>
      <span
        className="ml-auto h-[0.24cqw] w-[4cqw] shrink-0 text-amber-600/60 dark:text-amber-300/50"
        style={DENTES}
      />
    </div>
  )
}
