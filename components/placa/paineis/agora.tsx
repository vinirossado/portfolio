"use client"

import { ExternalLink } from "lucide-react"

import { useLanguage } from "@/components/language-provider"
import { Bloco, Folha, formatarData } from "@/components/placa/paineis/base"
import type { ApplePlaylist } from "@/lib/apple-music"
import type { MediumPost } from "@/lib/medium"

/**
 * O "agora" como quatro registradores: construindo, aprendendo, escrevendo,
 * ouvindo.
 *
 * A secao da home e um bloco de cartoes com o player do Apple Music embutido.
 * O player nao vem para ca de proposito: um iframe de terceiro dentro de um
 * dialogo modal fica com o foco preso e o Esc parando de fechar o painel. No
 * lugar dele, a lista das faixas e o link — quem quer ouvir abre no Apple
 * Music, que e onde a assinatura dele funciona de verdade.
 */
export default function PainelAgora({
  posts,
  playlist,
}: {
  posts: MediumPost[]
  playlist: ApplePlaylist | null
}) {
  const { language, t } = useLanguage()

  return (
    <Folha resumo={t("nowSubtitle")}>
      <div className="gap-x-10 sm:columns-2">
        <Bloco titulo={t("nowBuilding")}>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{t("nowBuildingBody")}</p>
        </Bloco>

        <Bloco titulo={t("nowLearning")}>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{t("nowLearningBody")}</p>
        </Bloco>

        <Bloco titulo={t("writing")} meta={posts.length ? `${posts.length}` : undefined}>
          {posts.length ? (
            <ul className="divide-y divide-slate-200/70 dark:divide-navy-800">
              {posts.slice(0, 6).map((post) => (
                <li key={post.link} className="py-1.5">
                  <a
                    href={post.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-baseline gap-3"
                  >
                    <span className="w-24 shrink-0 whitespace-nowrap font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                      {formatarData(post.date, language)}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm text-slate-700 group-hover:text-amber-700 dark:text-slate-200 dark:group-hover:text-amber-200">
                      {post.title}
                    </span>
                    <ExternalLink
                      size={11}
                      aria-hidden="true"
                      className="shrink-0 text-slate-400 opacity-0 transition-opacity group-hover:opacity-100"
                    />
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-600 dark:text-slate-300">{t("writingFallback")}</p>
          )}
        </Bloco>

        {playlist ? (
          <Bloco titulo={t("listening")} meta={`${playlist.totalFaixas} ${t("tracks")}`}>
            <a
              href={playlist.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-3"
            >
              <img
                src={playlist.capa}
                alt=""
                loading="lazy"
                className="h-12 w-12 shrink-0 rounded-md border border-amber-700/20 object-cover dark:border-amber-200/15"
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-slate-800 group-hover:text-amber-700 dark:text-white dark:group-hover:text-amber-200">
                  {playlist.nome}
                </span>
                <span className="block truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  {playlist.duracaoMin} min{playlist.curador ? ` · ${t("curatedBy")} ${playlist.curador}` : ""}
                </span>
              </span>
            </a>

            <ul className="mt-2 divide-y divide-slate-200/70 dark:divide-navy-800">
              {playlist.faixas.slice(0, 5).map((faixa) => (
                <li key={faixa.id} className="flex items-baseline gap-3 py-1.5">
                  <span className="min-w-0 flex-1 truncate text-sm text-slate-700 dark:text-slate-200">
                    {faixa.titulo}
                  </span>
                  <span className="min-w-0 max-w-[40%] shrink truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {faixa.artista}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] tabular-nums text-amber-800/80 dark:text-amber-200/70">
                    {faixa.duracao}
                  </span>
                </li>
              ))}
            </ul>
          </Bloco>
        ) : null}
      </div>
    </Folha>
  )
}
