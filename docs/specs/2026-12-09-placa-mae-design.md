# Portfolio como placa-mãe — desenho

Data: 2026-12-09 · branch `feat/placa-mae`

## O que é

Uma segunda **vista** do portfolio, em `/placa`: uma placa-mãe que ocupa a
janela inteira, com você no socket da CPU e cada outro componente abrindo uma
seção que já existe. Não é um site novo e não duplica conteúdo — é a mesma
página com outra casca.

> **Revisão 2 (mesmo dia).** A primeira versão era uma placa de 30×24 centrada
> numa página com cabeçalho, e cada peça era um link para `/#seção`. As duas
> coisas estavam erradas pelo mesmo motivo: a placa era *um bloco dentro de um
> site* em vez de *ser* o site. Em 30×24 (1.25) ela sobrava altura e faltava
> largura em qualquer monitor, e o link tirava você da placa — do lado de cá o
> clique parecia não ter feito nada. Agora a grade é 34×19 (16:9), a placa
> preenche a janela sem cabeçalho nenhum, e a seção abre em painel por cima.

## Decisões, e por que elas e não as outras

### Rota separada, não a home

`/placa` é uma rota própria, não a substituição do `app/page.tsx`. Três razões:

1. O pedido foi "uma versão do meu portfolio" — uma versão é uma alternativa,
   não uma troca.
2. O portfolio atual funciona, está indexado e tem a ordem de leitura que um
   recrutador espera. Apostar isso numa metáfora espacial é risco sem retorno.
3. Promover depois é uma linha em `app/page.tsx`. Reverter uma home quebrada
   não é.

### A placa é navegação, e a seção abre sobre ela

O componente mostra **o número**, não o texto: a DIMM diz quantas skills
existem e as três principais; a placa PCIe diz quantos projetos e os três
primeiros. Densidade de painel, não de parágrafo. Clicar abre a seção num
painel sobre a placa — `role="dialog"`, fecha no Esc, no X e no fundo.

O painel renderiza os **mesmos componentes** que a home monta (`About`,
`Skills`, `Projects`, `Experience`, `GithubStats`, `Now`), não cópias. Nenhum
texto desta vista existe duas vezes, e nenhuma tradução precisa ser mantida em
dois lugares.

Botão e não link, nas peças de seção: não há navegação, e um link que não
navega mente para o teclado e para o leitor de tela.

Isso resolve o modo de falha clássico do portfolio "criativo": um canvas sem
ordem de leitura onde o visitante não sabe onde clicar. Aqui o canvas é o menu,
e o conteúdo continua linear do outro lado do clique. Também evita a dívida
que mataria a ideia na segunda semana: conteúdo duplicado em 4 idiomas.

### SVG para o cobre, HTML para as peças

A camada de trilhas e o substrato são um `<svg>` de fundo (`aria-hidden`). As
peças são elementos `<a>`/`<button>` HTML posicionados por cima em
porcentagem, derivada da mesma grade. Nenhum `foreignObject`.

Em troca disso: foco de teclado nativo, ordem de tabulação real, `hover` e
tema do Tailwind, texto que quebra linha, e leitor de tela lendo links em vez
de formas. Um board inteiro em SVG custaria todos esses quatro.

### Topologia é dado, geometria é função pura

`lib/placa.ts` tem a grade (30×24 unidades), as 11 peças com footprint
`x,y,w,h` e os 9 barramentos. `lib/trilha.ts` tem a geometria: converte dois
pontos e um estilo de rota num `path` de SVG com **chanfro de 45°** nos
cantos.

O chanfro não é enfeite: trilha real de PCB nunca faz 90°, e é esse detalhe
que separa "placa" de "mapa de metrô". E como é função pura sobre domínio
aberto, dá teste de propriedade de verdade (regra 04), não só exemplo.

### O que os barramentos transmitem

Pulso viajando por `stroke-dashoffset`, com atraso por peça derivado de hash
determinístico do id — nunca todos juntos, nunca aleatório entre renders (o
site é `output: 'export'`, então aleatório quebraria hidratação).

`prefers-reduced-motion: reduce` desliga o pulso e deixa a trilha estática.

### A grade é 16:9, e isso não é detalhe

34×19 = 1.789. A proporção ATX de verdade é 1.25, e é a proporção errada aqui:
a placa não está numa caixa, está numa **tela**. Em 1.25 sobrava altura e
faltava largura em qualquer monitor, e o resultado era uma placa pequena no
meio de uma página grande. Em 16:9 ela preenche a janela — e é a janela que
vira a placa.

Largura = `min(100%, (100svh − 2.4vmin) × 34/19)`: a placa nunca passa da
dobra. Em largura e não em altura, porque com a altura fixada uma janela
estreita faria o `max-width` cortar a largura sem a altura acompanhar — a
proporção quebraria e as peças sairiam de cima das próprias vias.

Sem cabeçalho no desktop. A CPU já diz de quem é o portfolio; um título em
cima empurraria a placa para baixo da dobra, que é exatamente o que tirava a
imersão. O `<h1>` continua existindo, `sr-only`.

### Mobile não é a placa encolhida

Abaixo de `lg`, a placa some e entra uma lista empilhada das mesmas 11 peças,
com a serigrafia, o rótulo e o número de cada uma — e abrindo o mesmo painel.
Mesmo dado, mesma identidade visual, sem pan/zoom. Um canvas 2D largo em 390px
não é uma placa pequena, é uma placa ilegível.

A troca é `hidden lg:block` / `lg:hidden` — CSS, não detecção de viewport em
JS, que daria divergência de hidratação num export estático.

## Mapeamento

Cada destino aparece exatamente uma vez. Isso foi restrição de desenho, não
coincidência: duas peças apontando para a mesma seção fariam a metáfora
mentir.

| Peça | Serigrafia | Destino |
|---|---|---|
| CPU no socket | `U1 · VR-2017` | painel `about` — você; foto, cargo, anos |
| 4 DIMMs | `DIMM_A1–A4` | painel `skills` |
| Placas PCIe | `PCIE_X16_1` | painel `projects` |
| M.2 / SATA | `M.2_1` | painel `experience` — o histórico é o armazenamento |
| VRM + chokes | `VRM_PWM` | painel `github` — repos/stars/forks como leitura de tensão |
| Cristal | `XTAL1` | painel `now` — o clock é o agora |
| I/O traseiro | `REAR_IO` | GitHub, LinkedIn, Medium, Instagram — 4 portas |
| Conector ATX 24-pin | `ATX_24P` | Buy me a coffee — energia entra por aqui |
| DIP de 4 posições | `SW_LANG` | idioma: pt / en / ru / et são exatamente 4 |
| LED de power | `PWR_LED` | tema claro/escuro |
| Jumper de 2 pinos | `J_CLASSIC` | volta para `/` |

As duas últimas interativas e as duas primeiras do fim (`SW_LANG`, `PWR_LED`)
reusam `useLanguage()` e `useTheme()` que já existem — não há estado novo.

### Paleta

Nenhuma cor nova. O tema escuro já é navy + âmbar, que é literalmente uma
placa azul-escura com trilha de ouro ENIG. O tema claro vira placa branca
(`areia`) com trilha âmbar mais fechada, que também existe de verdade.

## Testes

`lib/trilha.ts` e as funções de `lib/placa.ts` entram na suíte do vitest, que
já cobre `lib/` com limiar de 80% (regra 02).

**Partições de `trilha()`:** mesmo ponto (degenerado), colinear horizontal,
colinear vertical, L de um canto, dogleg de dois cantos, chanfro 0 (canto
vivo), chanfro maior que a perna (precisa ser cortado), chanfro negativo
(inválido → lança), coordenada não-finita (inválido → lança).

**Fronteiras:** chanfro exatamente metade da perna (último válido) contra
metade + ε (primeiro que precisa cortar); chanfro 0 contra -ε.

**Propriedades (fast-check, já no projeto):**

1. extremos preservados — o path começa em `de` e termina em `para`
   (*difícil provar, fácil verificar*)
2. todo segmento é horizontal, vertical ou exatamente 45° (*invariante*)
3. determinismo — mesmos argumentos, string idêntica
4. simetria — `trilha(a,b,"hv")` invertida é `trilha(b,a,"vh")`
   (*caminhos diferentes, mesmo destino*)
5. a bounding box do chanfro nunca escapa da bounding box da polilinha
   (*invariante*)
6. com chanfro 0, os pontos são exatamente a polilinha de Manhattan
   (*oráculo*)

O teste de "nenhuma trilha atravessa um footprint" **já pegou um defeito
real**: na re-grade para 16:9 o corredor entre a base da CPU e o topo do bloco
PCIe ficou com 0.4 unidade, e a faixa de cima do `PCIE_BUS` (deslocada −0.21
do meio) entrou dentro da CPU. Reprovou antes de aparecer na tela.

**`validarPlaca()`** devolve as colisões de footprint. Partições: vazio, uma
peça, disjuntas, encostando (fronteira — válido), sobrepondo 1 unidade
(fronteira — inválido), fora da placa (inválido). E um teste roda sobre a
`PLACA` real afirmando zero colisões: é ele que protege o layout das minhas
coordenadas escritas à mão.

**Mutation:** não há stryker instalado neste repo. Pela regra 02 o eixo de
mutation fica `BLOCKED`, com revisão manual das assertivas no relatório — não
vira `PASS` por omissão.

## Arquivos

```
lib/trilha.ts                      geometria pura
lib/trilha.test.ts
lib/placa.ts                       grade, 11 peças, 9 barramentos
lib/placa-geometria.ts             âncoras, rotas, validação
lib/placa.test.ts
components/placa/vista.tsx         a casca: placa ou lista, mais o painel
components/placa/placa-mae.tsx     substrato + camadas
components/placa/trilhas.tsx       camada de cobre (SVG)
components/placa/parte.tsx         moldura de uma peça + despacho
components/placa/corpos.tsx        o corpo das peças de conteúdo
components/placa/corpos-io.tsx     o corpo das peças de borda e controle
components/placa/painel.tsx        a seção aberta sobre a placa
components/placa/lista-de-partes.tsx   a vista empilhada do mobile
components/placa/titulo.tsx        o cabeçalho (só mobile)
app/placa/page.tsx                 a rota
```

Todos nascem abaixo de 300 linhas (regra 01). As chaves de i18n novas vão em
`components/language-provider.tsx`, que passa de 500 linhas mas é tabela de
dado — isento pela regra 01.

## Fora de escopo

Pan/zoom, arrastar peças, roteamento automático de trilha com desvio de
obstáculo, modo "raio-x" de camadas, e qualquer conteúdo que já exista em uma
seção sendo reescrito aqui.
