# Portfolio como placa-mãe — desenho

Data: 2026-12-09 · branch `feat/placa-mae`

## O que é

Uma segunda **vista** do portfolio, em `/placa`: uma placa-mãe desenhada em
escala, com você no socket da CPU e cada outro componente apontando para uma
seção que já existe. Não é um site novo e não duplica conteúdo — é um índice
espacial da mesma página.

## Decisões, e por que elas e não as outras

### Rota separada, não a home

`/placa` é uma rota própria, não a substituição do `app/page.tsx`. Três razões:

1. O pedido foi "uma versão do meu portfolio" — uma versão é uma alternativa,
   não uma troca.
2. O portfolio atual funciona, está indexado e tem a ordem de leitura que um
   recrutador espera. Apostar isso numa metáfora espacial é risco sem retorno.
3. Promover depois é uma linha em `app/page.tsx`. Reverter uma home quebrada
   não é.

### A placa é navegação, não conteúdo

Cada componente é um link para a âncora da seção real (`/#skills`,
`/#projects`, …). O componente mostra **o número**, não o texto: a DIMM diz
quantas skills existem e as três principais; a placa PCIe diz quantos projetos
e os três primeiros. Densidade de painel, não de parágrafo.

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

### Mobile não é a placa encolhida

Abaixo de `lg`, a placa some e entra uma lista empilhada das mesmas 11 peças,
com a serigrafia, o rótulo e o número de cada uma. Mesmo dado, mesma
identidade visual, sem pan/zoom. Um canvas 2D largo em 390px não é uma placa
pequena, é uma placa ilegível.

A troca é `hidden lg:block` / `lg:hidden` — CSS, não detecção de viewport em
JS, que daria divergência de hidratação num export estático.

## Mapeamento

Cada destino aparece exatamente uma vez. Isso foi restrição de desenho, não
coincidência: duas peças apontando para a mesma seção fariam a metáfora
mentir.

| Peça | Serigrafia | Destino |
|---|---|---|
| CPU no socket | `U1 · VR-2017` | `/#about` — você; foto, cargo, anos |
| 4 DIMMs | `DIMM_A1–A4` | `/#skills` |
| Placas PCIe | `PCIE_X16_1` | `/#projects` |
| M.2 / SATA | `M.2_1` | `/#experience` — o histórico é o armazenamento |
| VRM + chokes | `VRM_PWM` | `/#github` — repos/stars/forks como leitura de tensão |
| Cristal | `XTAL1` | `/#now` — o clock é o agora |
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
lib/placa.ts                       grade, 11 peças, 9 barramentos, validação
lib/placa.test.ts
components/placa/placa-mae.tsx     substrato + camadas
components/placa/trilhas.tsx       camada de cobre (SVG)
components/placa/parte.tsx         moldura de uma peça + despacho
components/placa/corpos.tsx        o corpo de cada um dos 11 papéis
components/placa/lista-de-partes.tsx   a vista empilhada do mobile
app/placa/page.tsx                 a rota
```

Todos nascem abaixo de 300 linhas (regra 01). As chaves de i18n novas vão em
`components/language-provider.tsx`, que passa de 500 linhas mas é tabela de
dado — isento pela regra 01.

## Fora de escopo

Pan/zoom, arrastar peças, roteamento automático de trilha com desvio de
obstáculo, modo "raio-x" de camadas, e qualquer conteúdo que já exista em uma
seção sendo reescrito aqui.
