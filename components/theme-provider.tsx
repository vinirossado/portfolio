"use client"

import type React from "react"

import { createContext, useContext, useEffect, useLayoutEffect, useState } from "react"

import { CHAVE_DO_TEMA, TEMA_PADRAO, type Tema } from "@/lib/tema"

type Theme = Tema

type ThemeProviderProps = {
  children: React.ReactNode
  defaultTheme?: Theme
  storageKey?: string
}

type ThemeProviderState = {
  theme: Theme
  setTheme: (theme: Theme) => void
}

const initialState: ThemeProviderState = {
  theme: "system",
  setTheme: () => null,
}

const ThemeProviderContext = createContext<ThemeProviderState>(initialState)

/* `useEffect` roda DEPOIS da pintura: com o tema claro salvo, todo componente
   que le `theme` no render (o LED da placa, por exemplo) pintaria um frame
   escuro antes de corrigir. No cliente a leitura do localStorage vai num
   layout effect, que roda antes da pintura; no servidor nao existe layout
   effect, e `useEffect` nunca chega a rodar la. */
const useEfeitoDeLayout = typeof window === "undefined" ? useEffect : useLayoutEffect

export function ThemeProvider({
  children,
  defaultTheme = TEMA_PADRAO,
  storageKey = CHAVE_DO_TEMA,
  ...props
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(defaultTheme)
  /* O script inline do layout ja aplicou a classe certa antes do primeiro
     frame. Enquanto `montado` for falso, o efeito abaixo NAO toca na classe:
     na montagem o state ainda vale `defaultTheme`, e reaplica-lo repintaria o
     tema errado por um frame — o piscar preto antes do branco. */
  const [montado, setMontado] = useState(false)

  useEfeitoDeLayout(() => {
    const salvo = localStorage.getItem(storageKey) as Theme | null

    if (salvo) {
      setTheme(salvo)
    } else if (defaultTheme === "system") {
      setTheme(window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
    }

    setMontado(true)
  }, [defaultTheme, storageKey])

  useEffect(() => {
    if (!montado) return

    const root = window.document.documentElement

    root.classList.remove("light", "dark")

    if (theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
      root.classList.add(systemTheme)
    } else {
      root.classList.add(theme)
    }

    localStorage.setItem(storageKey, theme)
  }, [montado, theme, storageKey])

  const value = {
    theme,
    setTheme,
  }

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  )
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext)

  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider")
  }

  return context
}
