"use client"

import { ExternalLink } from "lucide-react"

import { useLanguage } from "@/components/language-provider"
import { Bloco, Folha, formatarData } from "@/components/placa/paineis/base"
import type { ApplePlaylist } from "@/lib/apple-music"
import { livrosDoPortfolio } from "@/lib/livros"
import type { MediumPost } from "@/lib/medium"

/**
 * O "agora" em cinco registradores: construindo, estudando, a seguir,
 * escrevendo, ouvindo.
 *
 * A versao anterior tinha quatro blocos de peso igual em duas colunas de CSS,
 * e nada ali era o "agora" — era uma lista de assuntos. Tres coisas mudaram:
 *
 * 1. CONSTRUINDO virou a manchete, em corpo maior e largura inteira. E a
 *    resposta a pergunta que o titulo faz.
 * 2. "A seguir" voltou. O painel tinha PERDIDO esse bloco na primeira versao —
 *    a chave existia no language-provider e a home mostrava, so este painel
 *    nao.
 * 3. O post mais recente ganhou capa, resumo e tags. Os tres campos ja vinham
 *    de `lib/medium.ts` e nenhum era usado aqui; a lista mostrava titulo e
 *    data e jogava fora o resto.
 *
 * Grade explicita e nao `columns`: aqui a ORDEM importa (manchete primeiro), e
 * coluna de CSS reordena o conteudo para equilibrar altura.
 */

/** A cor dominante da capa, quando a playlist tiver uma que sirva de acento. */
function fundoDoAcento(cor: string | null) {
  if (!cor) return undefined
  return { backgroundImage: `linear-gradient(135deg, ${cor}22, transparent 65%)` }
}

function PostDestaque({ post, idioma }: { post: MediumPost; idioma: string }) {
  return (
    <a
      href={post.link}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex gap-4 rounded-md border border-amber-700/20 bg-areia-50/70 p-3 transition-colors hover:border-amber-600/50 dark:border-amber-200/15 dark:bg-navy-800/60 dark:hover:border-amber-300/40"
    >
      {post.capa ? (
        <img
          src={post.capa}
          alt=""
          loading="lazy"
          className="hidden h-20 w-20 shrink-0 rounded object-cover sm:block"
        />
      ) : null}

      <div className="min-w-0">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-amber-700/70 dark:text-amber-200/55">
          {formatarData(post.date, idioma)}
        </p>
        <p className="mt-1 flex items-start gap-1.5 text-sm font-semibold leading-snug text-slate-800 group-hover:text-amber-700 dark:text-white dark:group-hover:text-amber-200">
          {post.title}
          <ExternalLink size={12} aria-hidden="true" className="mt-0.5 shrink-0 opacity-50" />
        </p>
        {post.snippet ? (
          <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
            {post.snippet}
          </p>
        ) : null}
      </div>
    </a>
  )
}

export default function PainelAgora({
  posts,
  playlist,
}: {
  posts: MediumPost[]
  playlist: ApplePlaylist | null
}) {
  const { language, t } = useLanguage()
  const [destaque, ...resto] = posts
  /* Vazia ate alguem escrever uma linha em `ESTANTE`, em lib/livros.ts — e o
     bloco inteiro some, em vez de abrir um vao com titulo e nada embaixo. */
  const livros = livrosDoPortfolio()

  return (
    <Folha resumo={`${t("nowSubtitle")} · ${t("nowUpdated")}`}>
      {/* A manchete: corpo maior, largura inteira, borda de acento a esquerda
          como a linha da passagem atual na trajetoria. */}
      <section className="border-l-2 border-amber-500 pl-4 dark:border-amber-300">
        <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-amber-800 dark:text-amber-200">
          {t("nowBuilding")}
        </h3>
        <p className="mt-2 text-base leading-relaxed text-slate-800 dark:text-slate-100 sm:text-lg">
          {t("nowBuildingBody")}
        </p>
      </section>

      <div className="mt-7 grid gap-x-10 sm:grid-cols-2">
        <Bloco titulo={t("nowLearning")}>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{t("nowLearningBody")}</p>
        </Bloco>

        <Bloco titulo={t("nowNext")}>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{t("nowNextBody")}</p>
        </Bloco>
      </div>

      <div className="grid gap-x-10 sm:grid-cols-2">
        <Bloco titulo={t("writing")} meta={posts.length ? `${posts.length}` : undefined}>
          {destaque ? (
            <>
              <PostDestaque post={destaque} idioma={language} />
              <ul className="mt-1 divide-y divide-slate-200/70 dark:divide-navy-800">
                {resto.slice(0, 4).map((post) => (
                  <li key={post.link} className="py-1.5">
                    <a
                      href={post.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-baseline gap-3"
                    >
                      <span className="w-20 shrink-0 whitespace-nowrap font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                        {formatarData(post.date, language)}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm text-slate-700 group-hover:text-amber-700 dark:text-slate-200 dark:group-hover:text-amber-200">
                        {post.title}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-sm text-slate-600 dark:text-slate-300">{t("writingFallback")}</p>
          )}
        </Bloco>

        {livros.length > 0 ? (
          <Bloco titulo={t("placaLivros")} meta={`${livros.length}`}>
            <ul className="divide-y divide-slate-200/70 dark:divide-navy-800">
              {livros.map((livro) => (
                <li key={livro.id} className="flex items-baseline gap-3 py-1.5">
                  {/* O estado vem antes do titulo: numa estante o que muda a
                      leitura e "li" ou "estou lendo", nao a ordem alfabetica. */}
                  <span
                    className={`w-12 shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] ${
                      livro.estado === "lido"
                        ? "text-amber-700 dark:text-amber-300"
                        : "text-slate-400 dark:text-slate-500"
                    }`}
                  >
                    {t(livro.estado === "lido" ? "placaLivroLido" : "placaLivroLendo")}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm text-slate-700 dark:text-slate-200">
                    {livro.titulo}
                  </span>
                  <span className="min-w-0 max-w-[38%] shrink truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {livro.autor ?? ""}
                  </span>
                </li>
              ))}
            </ul>
          </Bloco>
        ) : null}

        {playlist ? (
          <Bloco titulo={t("listening")} meta={`${playlist.totalFaixas} ${t("tracks")}`}>
            <a
              href={playlist.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex gap-4 rounded-md border border-amber-700/20 bg-areia-50/70 p-3 transition-colors hover:border-amber-600/50 dark:border-amber-200/15 dark:bg-navy-800/60 dark:hover:border-amber-300/40"
              style={fundoDoAcento(playlist.cor)}
            >
              <img
                src={playlist.capa}
                alt=""
                loading="lazy"
                className="h-20 w-20 shrink-0 rounded object-cover shadow-md"
              />
              <div className="min-w-0 self-center">
                <p className="truncate text-sm font-semibold text-slate-800 group-hover:text-amber-700 dark:text-white dark:group-hover:text-amber-200">
                  {playlist.nome}
                </p>
                <p className="mt-0.5 truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  {playlist.duracaoMin} min
                  {playlist.curador ? ` · ${t("curatedBy")} ${playlist.curador}` : ""}
                </p>
              </div>
            </a>

            {/* Numerada: uma playlist tem ordem, e uma lista sem numero parece
                um conjunto. */}
            <ol className="mt-2 divide-y divide-slate-200/70 dark:divide-navy-800">
              {playlist.faixas.slice(0, 5).map((faixa, i) => (
                <li key={faixa.id} className="flex items-baseline gap-3 py-1.5">
                  <span className="w-4 shrink-0 text-right font-mono text-[11px] tabular-nums text-slate-400 dark:text-slate-500">
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm text-slate-700 dark:text-slate-200">
                    {faixa.titulo}
                  </span>
                  <span className="min-w-0 max-w-[38%] shrink truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {faixa.artista}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] tabular-nums text-amber-800/80 dark:text-amber-200/70">
                    {faixa.duracao}
                  </span>
                </li>
              ))}
            </ol>
          </Bloco>
        ) : null}
      </div>
    </Folha>
  )
}
