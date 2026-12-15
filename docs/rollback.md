# Rollback do site

O deploy e o GitHub Actions (`.github/workflows/deploy.yml`), disparado por
push na `master`, por `workflow_dispatch` e por um cron diario. O Azure Static
Web Apps recebe `out/` por `action: upload` — **ele nao guarda versao
anterior**, entao nao existe "voltar" no portal da Azure. O rollback acontece
no git, e o CI republica.

## As âncoras

```
producao-antes-da-placa       →  dd964d0   (antes de a placa existir)
producao-antes-da-placa-raiz  →  9399d3b   (placa em /placa, home classica em /)
producao-antes-da-placa-larga →  fefbb3b   (placa na raiz, sem a extensao lateral)
producao-antes-do-recentro    →  b383904   (extensao sem teto, CPU em 45.6%)
```

Quatro, porque houve quatro saltos. A primeira e o site sem placa nenhuma. A
segunda e o estado em que a placa existia em `/placa` e a raiz ainda era o
portfolio classico — e provavelmente e para ela que voce quer voltar, se o que
incomodar for a troca da porta de entrada e nao a placa em si.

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

## Os endereços, depois de 2026-12-15

```
/           a placa          (era o portfolio classico)
/classico   o portfolio classico, completo
/placa      a placa, mesmo componente da raiz
```

`/placa` continua existindo porque foi publicado e esta em links que ja sairam
daqui. Com `output: 'export'` nao ha redirecionamento de servidor, entao a
rota fica apontando para o mesmo componente.

Nenhuma secao do portfolio classico foi removida em nenhum momento. O que
mudou foi o endereco dele.

## Rollback parcial: devolver a porta de entrada sem perder a placa

Se o problema for so a raiz ter virado a placa:

```bash
git revert -m 1 <sha-do-merge-da-troca-de-rota>
```

Ou, a mao, trocando as duas rotas de volta: `app/classico/page.tsx` volta a
ser `app/page.tsx`, e `app/page.tsx` volta a ser so o alias de `/placa`.

Atencao a um efeito colateral desta troca: os dois portoes de qualidade do
CI (posts do Medium e playlist) conferem `out/classico.html`, porque e la que
as secoes sao RENDERIZADAS. Se o classico voltar a ser a raiz, os dois voltam
a apontar para `out/index.html` — senao eles passam a verificar um arquivo que
nao existe, e o deploy para.

## Rollback parcial: tirar so a placa, mantendo o resto

Deixar a rota publicada e sem link para ela — some do caminho de quem nao
procura e continua acessivel por URL direta:

- `app/classico/page.tsx`: remova `<IrParaPlaca />`
- `components/footer.tsx`: remova o `<Link href="/">` que aponta para a placa
