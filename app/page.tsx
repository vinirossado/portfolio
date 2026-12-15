import type { Metadata } from "next"

import PaginaDaPlaca from "@/components/placa/pagina"

export const metadata: Metadata = {
  title: "Portfolio — Vinicius Rossado",
  description:
    "O portfolio desenhado como uma placa-mãe: a CPU sou eu, e cada componente leva a uma seção.",
}

/**
 * A rota raiz: a placa e a porta de entrada do portfolio.
 *
 * O portfolio classico nao foi removido — mudou de endereco, para
 * `/classico`, e continua completo. O jumper `J_CLASSIC` na placa e o link do
 * rodape levam ate ele.
 */
export default PaginaDaPlaca
