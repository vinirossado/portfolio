import type { Metadata } from "next"

import PaginaDaPlaca from "@/components/placa/pagina"

export const metadata: Metadata = {
  title: "Portfolio — Vinicius Rossado",
  description:
    "O portfolio desenhado como uma placa-mãe: a CPU sou eu, e cada componente leva a uma seção.",
}

/**
 * `/placa` continua existindo, servindo a MESMA pagina da raiz.
 *
 * Nao e duplicacao por descuido: este endereco foi publicado e esta em links
 * que ja sairam daqui. Com `output: 'export'` nao ha redirecionamento no
 * servidor para resolver isso — entao a rota fica, apontando para o mesmo
 * componente, e quem tiver o link antigo continua chegando.
 */
export default PaginaDaPlaca
