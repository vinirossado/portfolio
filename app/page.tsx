import Hero from "@/components/hero"
import About from "@/components/about"
import Skills from "@/components/skills"
import Projects from "@/components/projects"
import Experience from "@/components/experience"
import GithubStats from "@/components/github-stats"
import Now from "@/components/now"
import Footer from "@/components/footer"
import LanguageSwitcher from "@/components/language-switcher"
import Contact from "@/components/contact"
import ThemeToggle from "@/components/theme-toggle"
import BuyMeACoffeeButton from "@/components/buy-me-a-coffee"
import EasterEggs from "@/components/easter-eggs"
import { getMediumPosts } from "@/lib/medium"
import { getGithubData } from "@/lib/github"
import { getApplePlaylist } from "@/lib/apple-music"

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
      <LanguageSwitcher />
      <BuyMeACoffeeButton variant="header" />
      <Hero name="Vinicius Rossado" title="Senior Software Engineer" wallpaperUrl="/hero-wallpaper.webp" />
      <About />
      <Skills repos={github.lista} />
      <Projects />
      <Experience />
      <GithubStats dados={github} />
      <Now posts={posts} playlist={playlist} />
      {/*
        Contato escondido por enquanto (sem backend para receber o envio).
        O componente continua pronto: basta descomentar e, se quiser o envio
        de verdade, definir NEXT_PUBLIC_CONTACT_ENDPOINT (Formspree/Web3Forms).
        Sem essa variavel ele ja cai para mailto, que funciona sem servidor.

        IMPORTANTE: enquanto isto estiver comentado, os CTAs do Hero e do About
        NAO podem apontar para "#contact" — a ancora nao existe e o clique nao
        faz nada. Eles estao em mailto: ate o contato voltar.
      */}
      {/* <Contact /> */}
      <Footer />
      <EasterEggs />
    </main>
  )
}
