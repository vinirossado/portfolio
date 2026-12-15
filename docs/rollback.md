# Rollback do site

O deploy e o GitHub Actions (`.github/workflows/deploy.yml`), disparado por
push na `master`, por `workflow_dispatch` e por um cron diario. O Azure Static
Web Apps recebe `out/` por `action: upload` — **ele nao guarda versao
anterior**, entao nao existe "voltar" no portal da Azure. O rollback acontece
no git, e o CI republica.

## A âncora

```
producao-antes-da-placa  →  dd964d0
```

Tag anotada no commit que estava em producao em 2026-12-15, antes da vista de
placa-mae (`/placa`). O build que estava no ar foi feito em
`2026-12-14T22:37:54Z` pelo cron.

A tag existe no `origin`. O codigo novo tambem: a branch `feat/placa-mae`
continua publicada e **nao deve ser apagada** — e dela que a vista de placa
volta, se o rollback for revertido depois.

## Voltar o site inteiro

O merge da placa foi feito com `--no-ff`, entao ele e **um commit so** e
reverter e uma operacao atomica:

```bash
git checkout master
git pull
git revert -m 1 <sha-do-merge>   # `git log --merges -1` mostra qual e
git push
```

O CI roda e republica em poucos minutos. Nada e apagado: o historico da placa
continua na `master` e na branch.

Para desfazer o rollback depois, reverta a reversao:

```bash
git revert <sha-do-revert>
git push
```

## Conferir o que esta no ar

```bash
curl -s https://vinirossado.dev/build-info.json
```

Devolve `commit`, `builtAt` e `trigger`. E o selo que `scripts/gravar-build-info.mjs`
escreve no fim de todo build — se o `commit` ali nao for o que voce espera, o
deploy nao aconteceu ou aconteceu a partir de outro ponto.

## O que o rollback NAO desfaz

A vista de placa e uma rota NOVA (`/placa`). O portfolio classico em `/`
continua sendo o mesmo site, com duas adicoes visiveis: o botao fixo no canto
superior esquerdo e o link no rodape, ambos apontando para `/placa`.

Ou seja: reverter devolve exatamente o site anterior, e o unico conteudo que
some e a placa. Nenhuma secao do portfolio classico foi removida por este
trabalho.

## Rollback parcial: tirar so a porta de entrada

Se a placa for o problema mas voce nao quiser mexer no resto, da para deixar a
rota publicada e sem link para ela — some do caminho de todo mundo e continua
acessivel por URL direta:

- `app/page.tsx`: remova `<IrParaPlaca />`
- `components/footer.tsx`: remova o `<Link href="/placa">`

E uma mudanca de dois arquivos, e nao exige reverter nada.
