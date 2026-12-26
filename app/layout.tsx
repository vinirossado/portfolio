import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { LanguageProvider } from "@/components/language-provider"
import { ThemeProvider } from "@/components/theme-provider"
import { EMPRESA_ATUAL } from "@/lib/career"
import { SCRIPT_DO_TEMA } from "@/lib/tema"

const inter = Inter({ subsets: ["latin"] })

const siteUrl = "https://vinirossado.dev"
const title = "Vinicius Rossado — Senior Software Engineer"
/* Descrevia "identity, payments and mobile systems", que e o trabalho
   anterior (Riverty), nao o atual. Mesma defasagem que o Sobre tinha — so que
   esta aqui ia para o Google e para o card do LinkedIn. O nome da empresa vem
   de lib/career.ts, nao de uma string solta. */
const description =
  `Senior software engineer at ${EMPRESA_ATUAL.nome} in Billund: event-sourced services, cross-domain data and the ontology that ties them together.`

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  // Arquivos em /public são servidos na raiz — o prefixo "/public" dava 404.
  icons: {
    icon: "/favicon.ico",
    apple: "/apple.png",
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    title,
    description,
    images: [{ url: "/profilepic.jpeg", width: 1080, height: 1080, alt: "Vinicius Rossado" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/profilepic.jpeg"],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en-US" suppressHydrationWarning>
      <head>
        {/* Antes de qualquer pintura. Ver lib/tema.ts. */}
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_DO_TEMA }} />
      </head>
      <body className={inter.className}>
        <ThemeProvider>
          <LanguageProvider>{children}</LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
