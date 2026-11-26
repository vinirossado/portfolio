/**
 * Escreve out/build-info.json depois do build.
 *
 * Por que existe: o deploy diario parou em 2026-11-05 — o GitHub desativa
 * workflow agendado depois de 60 dias sem atividade no repositorio, e 60 dias
 * depois do ultimo commit cai exatamente nessa data. O site ficou 21 dias sem
 * ser reconstruido e nada apontou isso. Todos os runs do historico sao
 * `success`, porque o que falhou nao foi um run: foi a ausencia de runs, que
 * nao produz artefato nenhum.
 *
 * Este arquivo e o artefato que a ausencia passa a produzir. Com ele, "quando
 * foi o ultimo build" vira um GET, respondivel por qualquer coisa de fora —
 * o passo de aviso no workflow, scripts/conferir-liveness.sh, ou voce no
 * terminal. Sem ele a pergunta so tem resposta dentro do GitHub, que e
 * justamente o lado que para.
 *
 * Roda como `postbuild`, nao como passo de CI, para que o build local produza
 * exatamente o mesmo arquivo que o build do CI. Um selo que so existe no CI
 * nao da para testar antes de subir.
 *
 * NAO e mostrado na pagina de proposito. A data visivel na secao /now e
 * escrita a mao, e o comentario em components/now.tsx diz por que: derivar do
 * build faria o site dizer "atualizado hoje" com o conteudo velho. Este selo
 * responde "quando o build rodou", que e outra pergunta.
 */

import { execSync } from "node:child_process"
import { writeFileSync, existsSync } from "node:fs"

const DESTINO = "out/build-info.json"

if (!existsSync("out")) {
  console.error(`${DESTINO}: out/ nao existe — o build nao chegou ao fim?`)
  process.exit(1)
}

/* No CI o sha vem do ambiente; localmente, do git. `desconhecido` em vez de um
   valor plausivel: campo medido nao aceita chute (regra 03). */
function commitAtual() {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA
  try {
    return execSync("git rev-parse HEAD", { encoding: "utf8" }).trim()
  } catch {
    return "desconhecido"
  }
}

const info = {
  commit: commitAtual(),
  builtAt: new Date().toISOString(),
  /* Qual gatilho produziu este build: push, schedule, workflow_dispatch, ou
     "local". Distingue "o cron esta vivo" de "alguem empurrou a mao", que era
     exatamente a diferenca invisivel nos 21 dias. */
  trigger: process.env.GITHUB_EVENT_NAME ?? "local",
}

writeFileSync(DESTINO, JSON.stringify(info, null, 2) + "\n")
console.log(`${DESTINO}  commit=${info.commit.slice(0, 7)}  trigger=${info.trigger}`)
