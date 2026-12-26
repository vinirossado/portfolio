export type Tema = "dark" | "light" | "system"

/* A chave e o padrao moram aqui porque DOIS lugares precisam concordar sobre
   eles: o provider, que le e escreve o localStorage, e o script inline do
   layout, que pinta a classe antes do primeiro frame. Se divergirem, o script
   pinta um tema e o React troca por outro — que e exatamente o piscar que esta
   regra existe para impedir. */
export const CHAVE_DO_TEMA = "theme"
export const TEMA_PADRAO: Tema = "dark"

/**
 * Roda sincronamente no `<head>`, antes de qualquer pintura, e aplica a classe
 * do tema salvo. Sem ele o servidor entrega `<html>` sem classe, o primeiro
 * frame usa as variaveis do `:root` (claro) e so depois da hidratacao o tema
 * escuro entra — o flash branco antes do preto.
 */
export const SCRIPT_DO_TEMA = `(function(){try{var e=document.documentElement,t=localStorage.getItem(${JSON.stringify(
  CHAVE_DO_TEMA,
)})||${JSON.stringify(
  TEMA_PADRAO,
)};if("system"===t){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}if("light"!==t){t="dark"}e.classList.add(t)}catch(n){document.documentElement.classList.add(${JSON.stringify(
  TEMA_PADRAO,
)})}})()`
