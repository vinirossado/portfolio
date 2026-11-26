"use client"
import { Fragment, useEffect, useState } from "react"
import { anosDeExperiencia, EMPRESA_ATUAL } from "@/lib/career"
import { criarSnippets } from "@/lib/terminal-snippets"
import { motion } from "framer-motion"
import { useLanguage } from "@/components/language-provider"
import { Code, Award, Briefcase, CheckCircle2, Building2, Database, Radio, Eye, EyeOff } from "lucide-react"
import CodeTerminal from "./code-terminal"

interface HeroProps {
  name: string
  title: string
  /* Nao e um retrato: alimenta so o `backgroundImage` desfocado da secao. O
     nome anterior dizia "foto", e isso levou a trocar o retrato do About
     achando que se estava trocando o fundo do Hero. */
  wallpaperUrl: string
  yearsOfExperience?: number
}

export default function Hero({ name, title, wallpaperUrl, yearsOfExperience = anosDeExperiencia() }: HeroProps) {
  const { t } = useLanguage()

  /*
    "Ver a foto": tira o blur e mostra o wallpaper inteiro.

    Trocar `cover` por `contain` e parte essencial, nao enfeite. Com `cover`
    numa tela larga, uma foto 3:4 so aparece como uma faixa horizontal — tirar
    o blur mostraria a mesma faixa, nitida, e nao "a foto por completo".
    `contain` cabe a imagem inteira e o fundo escuro preenche as sobras.

    Enquanto esta aberto o conteudo sai (opacidade + `pointer-events: none`):
    o texto do hero depende do escurecimento para ser legivel, entao deixa-lo
    sobre a foto nitida daria texto ilegivel E imagem poluida ao mesmo tempo.
    Esc fecha, porque um modo que so sai pelo mesmo botao prende quem entrou
    sem querer.
  */
  const [verFoto, setVerFoto] = useState(false)

  useEffect(() => {
    if (!verFoto) return
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") setVerFoto(false)
    }
    window.addEventListener("keydown", aoTeclar)
    return () => window.removeEventListener("keydown", aoTeclar)
  }, [verFoto])
  const nameWords = name.split(" ")

  // Os dois codigos vivem em lib/terminal-snippets.ts: o terminal precisa do
  // nome do arquivo e do id da linguagem junto das linhas, nao so das linhas.
  const snippets = criarSnippets({
    nome: name,
    cargo: title,
    empresa: EMPRESA_ATUAL.nome,
    anos: yearsOfExperience,
  })

  return (
    <section className="relative h-screen flex items-center justify-center overflow-hidden">
      {/* Background image with blur */}
      <div
        className="absolute inset-0 z-0 bg-navy-950 transition-[filter,background-size] duration-500"
        style={{
          backgroundImage: `url(${wallpaperUrl})`,
          backgroundRepeat: "no-repeat",
          backgroundSize: verFoto ? "contain" : "cover",
          /* 70% e nao "center": a foto e 3:4 e numa tela larga o `cover` corta
             uma faixa horizontal. Centralizada, essa faixa caia no ceu — que e
             a maior parte da imagem — e a praca com os predios ficava de fora.
             70% desce o recorte para onde os predios estao. */
          backgroundPosition: verFoto ? "center" : "center 70%",
          filter: verFoto ? "none" : "blur(8px) brightness(0.7)",
        }}
      />

      {/* Overlay for better text visibility with gradient */}
      <div
        className={`absolute inset-0 bg-gradient-to-b from-blue-900/40 to-slate-900/60 dark:from-navy-900/80 dark:to-black/80 backdrop-blur-sm z-10 transition-opacity duration-500 ${verFoto ? "opacity-0" : "opacity-100"}`}
      />

      {/* Content */}
      <div
        className={`relative z-20 w-full max-w-7xl mx-auto px-4 grid md:grid-cols-2 gap-8 items-center transition-opacity duration-500 ${verFoto ? "opacity-0 pointer-events-none" : "opacity-100"}`}
        aria-hidden={verFoto}
      >
        {/* Left side - Text content */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="text-left"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
            className="mb-6 inline-block"
          >
            <div className="text-xs md:text-sm tracking-widest text-blue-200 dark:text-orange-200 uppercase font-medium mb-2">
              {t("welcome")}
            </div>
            <div className="h-0.5 w-20 bg-gradient-to-r from-blue-400 to-blue-200 dark:from-orange-500 dark:to-orange-300"></div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mb-2"
          >
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-blue-500/20 dark:bg-orange-500/20 backdrop-blur-sm border border-blue-400/30 dark:border-orange-400/30 text-blue-200 dark:text-orange-200 text-xs font-medium mb-4">
              <Award className="w-3.5 h-3.5 mr-1.5" />
              <span>
                {yearsOfExperience}+ {t("yearsExperience")}
              </span>
            </div>
          </motion.div>

          {/*
            Antes cada letra era um <span inline-block> pr\u00F3prio, ent\u00E3o o browser
            podia quebrar entre QUAISQUER dois caracteres \u2014 o nome renderizava
            como "Vinicius Rossad / o" em 1440px. E com delay de 0.1s por letra
            o nome levava ~1,6s para aparecer inteiro.
            Agora anima por palavra: a quebra s\u00F3 acontece entre palavras.
          */}
          <motion.h1
            className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-bold text-white mb-4 tracking-tight"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            {nameWords.map((word, index) => (
              <Fragment key={word + index}>
                <motion.span
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.12 * index + 0.3 }}
                  className="inline-block"
                >
                  {word}
                </motion.span>
                {/* espaco normal FORA do span: unico ponto de quebra permitido.
                    Nao usar \u00A0 aqui \u2014 deixaria o nome inteiro inquebravel. */}
                {index < nameWords.length - 1 ? " " : null}
              </Fragment>
            ))}
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="mb-8"
          >
            <h2 className="text-xl md:text-2xl text-blue-100 dark:text-orange-100 font-light">
              <span className="text-blue-300 dark:text-orange-400">&lt;</span> {title}{" "}
              <span className="text-blue-300 dark:text-orange-400">/&gt;</span>
            </h2>

            {/* Onde eu trabalho hoje. O hero mostrava cargo e anos de casa mas
                nunca a empresa — quem chegava pelo LinkedIn nao tinha ancora
                nenhuma. Nome e URL vem de lib/career.ts; so o rotulo traduz. */}
            <a
              href={EMPRESA_ATUAL.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/25 dark:border-orange-400/30 bg-white/10 dark:bg-orange-500/10 px-3 py-1.5 text-sm text-blue-50 dark:text-orange-100 backdrop-blur-sm transition-colors hover:bg-white/20 dark:hover:bg-orange-500/20"
            >
              <Building2 className="h-4 w-4 flex-shrink-0 text-blue-200 dark:text-orange-300" />
              <span className="text-blue-200/80 dark:text-orange-200/80">{t("currentlyAt")}</span>
              <span className="font-medium">{EMPRESA_ATUAL.nome}</span>
            </a>
          </motion.div>

          {/* Key achievements */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
            className="space-y-3 mb-8"
          >
            {[
              { icon: <Briefcase className="w-4 h-4" />, text: t("seniorAchievement1") },
              { icon: <CheckCircle2 className="w-4 h-4" />, text: t("seniorAchievement2") },
              { icon: <Award className="w-4 h-4" />, text: t("seniorAchievement3") },
            ].map((achievement, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.8 + index * 0.1 }}
                className="flex items-center text-blue-100 dark:text-orange-100"
              >
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-500/20 dark:bg-orange-500/20 flex items-center justify-center mr-3">
                  {achievement.icon}
                </div>
                <p className="text-sm md:text-base">{achievement.text}</p>
              </motion.div>
            ))}
          </motion.div>

                    <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-10 sm:mb-0"
          >
            <a
              href="#about"
              className="px-4 sm:px-6 py-2.5 sm:py-3 bg-white/10 hover:bg-white/20 dark:bg-orange-500/10 dark:hover:bg-orange-500/20 text-white border border-white/30 dark:border-orange-500/30 backdrop-blur-sm rounded-full font-medium transition-all text-sm sm:text-base text-center"
            >
              {t("viewWork")}
            </a>
            {/* Secao #contact esta escondida no page.tsx (sem backend), entao
                aponta para mailto — nao para uma ancora que nao existe. */}
            <a
              href="mailto:vinirossado@gmail.com"
              className="px-4 sm:px-6 py-2.5 sm:py-3 bg-blue-600/90 hover:bg-blue-600 dark:bg-orange-500/90 dark:hover:bg-orange-500 text-white rounded-full font-medium transition-all shadow-lg shadow-blue-500/20 dark:shadow-orange-500/20 hover:shadow-blue-500/40 dark:hover:shadow-orange-500/40 text-sm sm:text-base text-center"
            >
              {t("contactMe")}
            </a>
          </motion.div>
        </motion.div>

        {/* Right side - Terminal */}
        <CodeTerminal snippets={snippets} />
      </div>

      {/* Tech stack badges */}
            {/* Tech stack badges */}
      <div className="absolute bottom-32 sm:bottom-20 left-0 right-0 z-20 flex justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1 }}
          className="flex flex-wrap justify-center gap-1 sm:gap-3 max-w-xs sm:max-w-2xl px-2"
        >
          {[
            { icon: <Code className="w-3 h-3 sm:w-4 sm:h-4" />, text: "F#" },
            { icon: <Code className="w-3 h-3 sm:w-4 sm:h-4" />, text: "C#" },
            { icon: <Code className="w-3 h-3 sm:w-4 sm:h-4" />, text: "TypeScript" },
            { icon: <Database className="w-3 h-3 sm:w-4 sm:h-4" />, text: "RDF / SPARQL" },
            { icon: <Radio className="w-3 h-3 sm:w-4 sm:h-4" />, text: "Pulsar" },
          ].map((tech, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 1.1 + index * 0.1 }}
              className="flex items-center gap-0.5 sm:gap-1.5 bg-slate-800/50 dark:bg-navy-900/50 backdrop-blur-sm border border-slate-700/50 dark:border-orange-900/30 rounded-full px-1.5 sm:px-3 py-0.5 sm:py-1.5 text-xs text-blue-100 dark:text-orange-100"
            >
              {tech.icon}
              <span>{tech.text}</span>
            </motion.div>
          ))
          }
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20"
        animate={{
          y: [0, 10, 0],
        }}
        transition={{
          repeat: Number.POSITIVE_INFINITY,
          duration: 1.5,
        }}
      >
        <div className="w-6 h-10 border-2 border-white/50 dark:border-orange-500/50 rounded-full flex justify-center">
          <div className="w-1 h-2 bg-white/70 dark:bg-orange-500/70 rounded-full mt-2"></div>
        </div>
      </motion.div>

      {/* z-30 para continuar clicavel com o conteudo apagado. */}
      <button
        type="button"
        onClick={() => setVerFoto((v) => !v)}
        aria-pressed={verFoto}
        className="absolute bottom-6 right-6 z-30 inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/40 px-4 py-2 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:bg-black/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
      >
        {verFoto ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        {verFoto ? t("hidePhoto") : t("viewPhoto")}
      </button>
    </section>
  )
}
