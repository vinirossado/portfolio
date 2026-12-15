import type { Metadata } from "next"

import Hero from "@/components/hero"
import About from "@/components/about"
import Skills from "@/components/skills"
import Projects from "@/components/projects"
import Experience from "@/components/experience"
import GithubStats from "@/components/github-stats"
import Now from "@/components/now"
import Footer from "@/components/footer"
import LanguageSwitcher from "@/components/language-switcher"
import ThemeToggle from "@/components/theme-toggle"
import BuyMeACoffeeButton from "@/components/buy-me-a-coffee"
import EasterEggs from "@/components/easter-eggs"
import IrParaPlaca from "@/components/ir-para-placa"
import { getMediumPosts } from "@/lib/medium"
import { getGithubData } from "@/lib/github"
import { getApplePlaylist } from "@/lib/apple-music"

export const metadata: Metadata = {
  title: "Vinicius Rossado — Senior Software Engineer",
}

/**
 * O portfolio classico, que ate 2026-12-15 era a raiz.
 *
 * Mudou de endereco quando a placa virou a porta de entrada; nao perdeu nada.
 * Chega-se aqui pelo jumper `J_CLASSIC` na placa e pelo link do rodape.
 */
export default async function Home() {
  /*
    Server Component: com `output: 'export'` isso roda no build e os posts
    ficam embutidos no HTML. Se falhar, volta [] e a secao mostra so o link.

    Sem limite: a secao mostra todos os posts que o feed devolver. Fixar um
    numero aqui ja escondeu posts duas vezes — ver o comentario em lib/medium.ts.
  */
  // As tres leituras externas correm juntas: uma nao espera a outra.
  const [posts, github, playlist] = await Promise.all([
    getMediumPosts(),
    getGithubData(),
    getApplePlaylist(),
  ])

  return (
    <main className="min-h-screen bg-gradient-to-b from-areia-50 to-areia-50 dark:from-navy-900 dark:to-navy-800">
      <ThemeToggle />
      <IrParaPlaca />
      <LanguageSwitcher />
      <BuyMeACoffeeButton variant="header" />
      <Hero name="Vinicius Rossado" title="Senior Software Engineer" wallpaperUrl="/hero-wallpaper.webp" />
      <About />
      <Skills repos={github.lista} />
      <Projects />
      <Experience />
      <GithubStats dados={github} />
      <Now posts={posts} playlist={playlist} />
      <Footer />
      <EasterEggs />
    </main>
  )
}
