"use client"

import type React from "react"

import { motion, useInView } from "framer-motion"
import { useRef, } from "react"
import { Code, CreditCard, Network, Smartphone, Terminal } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { EMPRESA_ATUAL } from "@/lib/career"
import PadraoDeFundo from "@/components/padrao-de-fundo"

/**
 * O nome da empresa vem de lib/career.ts, nao do texto traduzido.
 *
 * Escrever "The LEGO Group" dentro das quatro strings criaria uma quinta copia
 * do nome — e o career.ts existe precisamente porque Hero, /now e a timeline
 * "so ficavam em sincronia por disciplina". O `t()` nao interpola (a assinatura
 * e `(key: string) => string` e mudar isso mexeria em 14 arquivos), entao a
 * troca acontece aqui, so onde e necessaria.
 */
export function comEmpresa(texto: string) {
  return texto.replace(/\{empresa\}/g, EMPRESA_ATUAL.nome)
}

/**
 * Destaca os trechos entre `**` de uma string traduzida.
 *
 * O alvo sao os nomes proprios dentro do corpo dos cards — e a diferenca
 * entre "trabalho com event sourcing" e "trabalho com event sourcing NA
 * LEGO". Sao eles que ancoram a afirmacao, e ficavam achatados no texto
 * corrido.
 *
 * A marcacao vive na string traduzida, e nao no JSX, porque a posicao do nome
 * muda com o idioma: em estoniano o nome da empresa recebe sufixo e vem antes
 * do resto ("{empresa}-s: ..."). Partir a frase em pedacos no componente
 * fixaria a ordem do portugues nos quatro idiomas.
 *
 * `**` e nao HTML na string: `dangerouslySetInnerHTML` sobre texto traduzido
 * transforma qualquer edicao de traducao numa superficie de injecao, para
 * ganhar um negrito.
 */
export function realce(texto: string) {
  return texto.split(/\*\*(.+?)\*\*/g).map((pedaco, i) =>
    // os indices impares sao o que estava entre os asteriscos
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold text-slate-800 dark:text-white">
        {pedaco}
      </strong>
    ) : (
      pedaco
    ),
  )
}

export default function About() {
  const { t } = useLanguage()
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, amount: 0.1, margin: "0px 0px 15% 0px" })

  /*
    Dominios em que eu trabalho, e nao servicos que eu ofereco. O conteudo
    anterior prometia "APIs robustas com Node.js, Express e TypeScript" — e
    `Express` aparecia num unico lugar do site, este card. Nenhum dos 9
    projetos usa Node ou Express. Cada um dos quatro abaixo tem um projeto ou
    um emprego da propria pagina por tras.
  */
  /*
    Dominios em que eu trabalho, e nao servicos que eu ofereco. O conteudo
    anterior prometia "APIs robustas com Node.js, Express e TypeScript" — e
    `Express` aparecia num unico lugar do site, este card. Nenhum dos 9
    projetos usa Node ou Express.

    A ordem e cronologica ao contrario: o que eu faco HOJE vem primeiro. Antes
    abria com KYC, que e o trabalho mais antigo da lista.
  */
  const dominios: { icon: React.ReactNode; title: string; description: React.ReactNode }[] = [
    {
      icon: <Network className="w-5 h-5" />,
      title: t("aboutDomainEvents"),
      description: realce(comEmpresa(t("aboutDomainEventsBody"))),
    },
    {
      icon: <CreditCard className="w-5 h-5" />,
      title: t("aboutDomainPayments"),
      description: realce(t("aboutDomainPaymentsBody")),
    },
    {
      icon: <Smartphone className="w-5 h-5" />,
      title: t("aboutDomainMobile"),
      description: realce(t("aboutDomainMobileBody")),
    },
    {
      icon: <Terminal className="w-5 h-5" />,
      title: t("aboutDomainTooling"),
      description: realce(t("aboutDomainToolingBody")),
    },
  ]

  return (
    <section id="about" className="py-20 px-4 md:px-8 relative overflow-hidden">
      {/* Background elements */}
      <div className="absolute inset-0 bg-white dark:bg-navy-900">
        <PadraoDeFundo />
      </div>

      <div className="max-w-6xl mx-auto relative z-10">
        <motion.h2
          className="text-3xl md:text-4xl font-bold text-slate-800 mb-8 text-center dark:text-white"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          ref={ref}
        >
          {t("about")}
        </motion.h2>

        <div className="grid md:grid-cols-2 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-blue-400 rounded-full blur-md opacity-70"></div>
              <div className="relative aspect-square max-w-md mx-auto rounded-full overflow-hidden border-4 border-white dark:border-navy-800 shadow-xl">
                {/*
                  O nome do arquivo carrega o hash do conteudo.

                  Sem ele a troca da foto nao chega a quem ja visitou: o caminho
                  continuaria o mesmo, entao o navegador — e o CDN do Azure —
                  servem a versao em cache. Aconteceu exatamente isso aqui: a
                  foto foi trocada e a pagina seguiu mostrando a anterior. Com o
                  hash no nome, conteudo novo e URL nova, e o cache deixa de ser
                  um problema por construcao. Ao trocar a foto, recalcule o hash
                  (`md5 -q arquivo | cut -c1-8`) e atualize esta linha.

                  `objectPosition` em 25% e nao no centro porque a foto e um
                  plano aberto: a figura fica no terco superior, e um recorte
                  centralizado jogava a cabeca contra a borda do circulo, que e
                  onde a mascara corta mais.
                */}
                <img
                  src="/vinicius.b8a07633.webp"
                  alt="Vinicius Rossado"
                  className="w-full h-full object-cover"
                  style={{ objectPosition: "center 25%" }}
                />
              </div>

              {/* Tech badges */}
              <motion.div
                className="absolute -bottom-5 -right-5 bg-white dark:bg-navy-800 rounded-full shadow-lg p-3 border border-blue-100 dark:border-navy-700"
                initial={{ scale: 0 }}
                animate={isInView ? { scale: 1 } : {}}
                transition={{ duration: 0.4, delay: 0.6, type: "spring" }}
              >
                <Code className="w-6 h-6 text-blue-500 dark:text-orange-500" />
              </motion.div>

              <motion.div
                className="absolute -top-5 -left-5 bg-white dark:bg-navy-800  rounded-full shadow-lg p-3 border border-blue-100  dark:border-navy-700"
                initial={{ scale: 0 }}
                animate={isInView ? { scale: 1 } : {}}
                transition={{ duration: 0.4, delay: 0.7, type: "spring" }}
              >
                <Code className="w-6 h-6 text-blue-500 dark:text-orange-500" />
              </motion.div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="space-y-6"
          >
            <div className="inline-block px-3 py-1 bg-blue-100 dark:bg-orange-900/50 text-blue-700 dark:text-orange-400 rounded-full text-sm font-medium">
              {t("seniorEngineer")}
            </div>

            <h3 className="text-2xl font-bold text-slate-800 dark:text-white">{t("transformingIdeas")}</h3>

            <div className="space-y-4 text-slate-700 dark:text-slate-300">
              <p className="text-lg">{comEmpresa(t("aboutIntro1"))}</p>
              <p>{comEmpresa(t("aboutIntro2"))}</p>
              <p>{t("aboutIntro3")}</p>
            </div>

            <div className="pt-4 flex flex-wrap gap-4">
              {/* Secao #contact escondida por enquanto — mailto em vez de ancora morta. */}
              <a
                href="mailto:vinirossado@gmail.com"
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 dark:bg-orange-500 dark:hover:bg-orange-600 text-white rounded-lg font-medium transition-all shadow-lg shadow-blue-500/20 dark:shadow-orange-500/20 hover:shadow-blue-500/40 dark:hover:shadow-orange-500/40"
              >
                {t("contactMe")}
              </a>
              <a
                href="#projects"
                className="px-6 py-3 bg-areia-100 hover:bg-slate-200
                 dark:bg-navy-800 dark:hover:bg-slate-700
                  text-slate-800 dark:text-white
                   rounded-lg font-medium transition-all
                    border border-slate-200 dark:border-navy-700">
                {t("seeProjects")}
              </a>
            </div>
          </motion.div>
        </div>

        {/* Services section */}
        <motion.div
          className="mt-20 grid md:grid-cols-2 lg:grid-cols-4 gap-6"
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          {dominios.map((service, index) => (
            <motion.div
              key={service.title}
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.4, delay: 0.7 + index * 0.1 }}
              className="bg-white dark:bg-navy-800 rounded-xl p-6 shadow-lg border border-slate-100 dark:border-navy-700 hover:border-blue-200 dark:hover:border-orange-800 transition-all hover:shadow-xl group"
            >
              <div className="flex flex-col h-full">
                <div className="p-3 rounded-lg bg-blue-100 dark:bg-navy-700 text-blue-600 dark:text-orange-500 w-fit mb-4 group-hover:bg-blue-600 dark:group-hover:bg-orange-600 group-hover:text-white transition-colors">
                  {service.icon}
                </div>

                <h3 className="font-bold text-slate-800 dark:text-white mb-2">{service.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-200 flex-grow">{service.description}</p>

                <div /* Ambar nos DOIS temas, e nao azul no claro / laranja no escuro.
                  E o unico detalhe que nao troca de cor junto com o tema, de
                  proposito: amarra os dois a mesma foto do Hero, onde a luz dos
                  postes e ambar tanto de dia quanto de noite. Fica nos tracinhos
                  decorativos e nao nos botoes — acento, nao acao. */
              className="mt-4 h-0.5 w-12 bg-amber-400 dark:bg-amber-500 group-hover:w-full transition-all duration-300"></div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

