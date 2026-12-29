---
name: Curso intensivo de Vim
description: Curso de Vim em português, com exercícios em um editor de verdade
colors:
  ground: "#161b23"
  key: "#222a35"
  key-up: "#2b3543"
  card: "#2a3341"
  line: "#313c4b"
  edge: "#56657a"
  rim: "#8c9ab2"
  base: "#0c0f14"
  ink: "#e4e7ef"
  soft: "#b0b8c7"
  accent: "#a9b4dc"
  accent-ink: "#12161e"
  picked: "#4b5880"
  cut: "#6b3f4c"
  new: "#365a4b"
  bg-main: "#10141b"
  bg-dim: "#171c25"
  bg-popup: "#1b212c"
  fg-main: "#e4e7ef"
  fg-dim: "#8f99ac"
  fg-alt: "#c3cdea"
  border: "#343f50"
  blue: "#a9b4dc"
  teal: "#8ccfc4"
  bg-added: "#17302a"
  bg-removed: "#3a2028"
  ground-light: "#eff1f6"
  key-light: "#e0e4ed"
  card-light: "#ffffff"
  ink-light: "#1b2230"
  soft-light: "#4d586c"
  accent-light: "#46538c"
  bg-main-light: "#fbfcfe"
  fg-main-light: "#1b2230"
typography:
  display:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "clamp(34px, 5vw, 52px)"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "clamp(23px, 2.6vw, 30px)"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 500
    lineHeight: 1.55
  command:
    fontFamily: "FiraCode Nerd Font Mono, ui-monospace, SF Mono, Menlo, monospace"
    fontSize: "clamp(52px, 6vw, 76px)"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "-0.04em"
  code:
    fontFamily: "FiraCode Nerd Font Mono, ui-monospace, SF Mono, Menlo, monospace"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.7
  editor:
    fontFamily: "FiraCode Nerd Font Mono, ui-monospace, SF Mono, Menlo, monospace"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  kbd: "5px"
  nav: "9px"
  key: "12px"
  card: "16px"
spacing:
  key-gap: "10px"
  card: "28px"
  section-compact: "72px"
  section: "96px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-ink}"
    rounded: "{rounded.key}"
    padding: "15px 26px"
  button-primary-hover:
    backgroundColor: "#c3cbe9"
  button-quiet:
    backgroundColor: "{colors.key-up}"
    textColor: "{colors.ink}"
    rounded: "{rounded.key}"
    padding: "15px 26px"
  button-quiet-hover:
    backgroundColor: "#38455a"
  key:
    backgroundColor: "{colors.key}"
    textColor: "{colors.soft}"
    rounded: "{rounded.key}"
    padding: "10px 18px"
  key-hover:
    backgroundColor: "{colors.key-up}"
    textColor: "{colors.ink}"
  key-pressed:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-ink}"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "28px 30px"
  field:
    backgroundColor: "{colors.key}"
    textColor: "{colors.ink}"
    rounded: "{rounded.key}"
    padding: "13px 16px"
  nav-link:
    textColor: "{colors.soft}"
    typography: "{typography.label}"
    rounded: "{rounded.nav}"
    padding: "9px 14px"
  nav-link-active:
    backgroundColor: "{colors.key-up}"
    textColor: "{colors.ink}"
  kbd:
    backgroundColor: "{colors.key-up}"
    textColor: "{colors.ink}"
    rounded: "{rounded.kbd}"
---

# Design System: Curso intensivo de Vim

## Overview

**Creative North Star: "O mapa de teclas"**

Um comando de Vim é uma ação, um alcance e um alvo. A interface desenha isso com três peças: a tecla é o que se aperta, a linha é a ligação entre as teclas e a ficha é o resultado. O mapa da página inicial usa as três juntas. As outras páginas usam as mesmas peças em listas, grades e fichas de estudo.

As cores dependem do tema que a pessoa escolhe entre 18, com o Modus Vivendi como padrão. As páginas, a moldura do editor e as janelas usam o mesmo tema. O que separa os ambientes é a fonte e o tom: páginas e enunciado em Hanken Grotesk, sobre um tom próximo do fundo do tema, e editor e texto da lição em Fira Code, sobre o próprio fundo. A versão para Neovim usa os mesmos valores.

O visual é discreto: contraste alto no texto e nenhuma cor quente e saturada em área grande. As páginas comuns não imitam um terminal.

**Key Characteristics:**

- Fundo do tema e superfícies em tons próximos, sem gradiente decorativo.
- Um só destaque por tema, para ação, escolha, caminho e progresso.
- Fira Code apenas em teclas, comandos e código.
- Os exemplos mostram o texto antes e depois do comando.
- Movimento curto, usado para mostrar para onde foi o cursor ou o caminho escolhido.

## Colors

Os valores de cada tema ficam em `src/styles/themes.css`, gerado por `scripts/temas.mjs`. Os papéis são os mesmos em todos. As descrições abaixo e a tabela no fim desta seção citam o Grafite, o tema próprio do curso, como exemplo.

### Primary

- **Lavanda** (`accent`, #a9b4dc): botão principal, tecla escolhida, linha do caminho, progresso, link, cursor dos exemplos e contorno de foco. O texto sobre ela é `accent-ink` (#12161e).

### Secondary

- **Trecho marcado** (`picked`, #4b5880): seleção de texto, trecho alcançado pelo comando e teclas já aprendidas no teclado. Texto branco.
- **Trecho removido** (`cut`, #6b3f4c): o que o comando apaga e as teclas que só existem na solução da pessoa.
- **Trecho novo** (`new`, #365a4b): o que o comando escreve e as teclas que só existem na solução de referência.

### Neutral

- **Grafite** (`ground`, #161b23): fundo das páginas, da barra de cima e do enunciado.
- **Tecla** (`key`, #222a35): teclas, campos e blocos de código. `key-up` (#2b3543) é a tecla apontada, a aba atual, o botão secundário e o fundo de `kbd`.
- **Ficha** (`card`, #2a3341): superfície do resultado e do exercício concluído.
- **Linha** (`line`, #313c4b): divisórias e ligações não escolhidas do mapa.
- **Borda** (`edge`, #56657a): contorno de campo e de caixa de tarefa. Não serve para texto, porque tem 2,9:1 sobre o grafite.
- **Contorno claro** (`rim`, #8c9ab2): contorno do botão secundário sobre ficha e posição anterior do cursor.
- **Base** (`base`, #0c0f14): lateral de baixo das teclas.
- **Texto** (`ink`, #e4e7ef) e **texto de apoio** (`soft`, #b0b8c7): títulos e conteúdo no primeiro, descrições e contagens no segundo. Os dois passam de 4,5:1 em todas as superfícies acima.

### Editor

- **Fundo e texto** (`bg-main`, #10141b, e `fg-main`, #e4e7ef): janelas do editor e da lição.
- **Fundo secundário** (`bg-dim`, #171c25): numeração de linhas, código na lição e painel do resultado esperado.
- **Texto secundário** (`fg-dim`) e **subtítulos e código na lição** (`fg-alt`).
- **Comando na lição** (`teal`, #8ccfc4).
- **Modo:** bloco na linha de status da janela ativa. Lavanda no Normal, verde no Insert, vermelho no Replace, roxo no Visual e amarelo na linha de comando, sempre com o nome do modo escrito.
- **Diferença** (`bg-added` e `bg-removed`): linhas do resultado esperado e linhas que ainda não estão certas.
- **Código:** `keyword` violeta, `string` verde, `constant` areia, `fnname` azul, `property` e `type` em tons de turquesa.

### Claro e escuro

| Cor | Claro | Escuro |
| --- | --- | --- |
| `ground` | #eff1f6 | #161b23 |
| `key` | #e0e4ed | #222a35 |
| `key-up` | #d5dbe7 | #2b3543 |
| `card` | #ffffff | #2a3341 |
| `line` | #d2d8e3 | #313c4b |
| `ink` | #1b2230 | #e4e7ef |
| `soft` | #4d586c | #b0b8c7 |
| `accent` | #46538c | #a9b4dc |
| `accent-ink` | #ffffff | #12161e |
| `picked` | #c2cdf0 | #4b5880 |
| `cut` | #f3cfd4 | #6b3f4c |
| `new` | #c4e5d1 | #365a4b |
| `bg-main` | #fbfcfe | #10141b |
| `bg-dim` | #eef1f6 | #171c25 |
| `fg-main` | #1b2230 | #e4e7ef |
| `fg-dim` | #5b6579 | #8f99ac |
| `fg-alt` | #35436f | #c3cdea |
| `teal` | #0f665c | #8ccfc4 |

### Named Rules

**Regra do par.** Toda cor nova entra em `scripts/temas.mjs`, calculada para todos os temas, nunca direto no CSS. Todo tema tem um par do outro modo. O texto precisa de 4,5:1 e as cores de código, de 3:1.

**Regra do destaque único.** O `accent` do tema é a única cor de ação e de escolha nas páginas. `cut` e `new` só marcam diferença de texto ou de solução.

## Typography

**Display e Body Font:** Hanken Grotesk, variável, com system-ui como alternativa.
**Label/Mono Font:** Fira Code Nerd Font Mono, em 400 e 700, com ui-monospace como alternativa e ligaduras desligadas no editor.

As duas fontes são servidas pelo próprio site. A Hanken Grotesk cuida da leitura e da navegação. A Fira Code indica o que se digita.

### Hierarchy

- **Display** (600, 34 a 52px, 1.08): título da página, um por página.
- **Headline** (600, 23 a 30px, 1.2): seções.
- **Title** (600, 20px, 1.3): jogos, dias e subtítulos do manual.
- **Body** (400, 17px, 1.55): texto corrido, com até 68ch. O apoio abaixo do título e a página de perguntas usam 18px.
- **Label** (500, 16px): abas. Notas e registros usam 15px em peso 400.
- **Command** (Fira Code, 52 a 76px, 1.1): o comando no alto da ficha. No celular, a ficha do cheatsheet usa 32px.
- **Code** (Fira Code, 16px, 1.7): exemplos nas fichas. Blocos do manual usam 15px.
- **Editor** (Fira Code, 15px): janelas do editor, com entrelinha 1.5, e lição, com 1.6. Cai para 14px abaixo de 1180px de largura e para 13px em telas com até 520px de altura. Os títulos da lição usam 34px e 21px em negrito.

O enunciado do exercício usa título de 24px e texto de 16px em Hanken Grotesk. Contagens usam algarismos de largura fixa.

### Named Rules

**Regra da Fira Code.** Fora do editor, a Fira Code só aparece em tecla, comando e código. Navegação, títulos, botões e texto usam Hanken Grotesk.

## Layout

As páginas têm largura máxima de 1296px e margem lateral de `clamp(18px, 5vw, 72px)`. A barra de abas fica fixa no alto. O cabeçalho põe o título à esquerda e a ação principal à direita, alinhados pela base, e quebra em duas linhas quando falta espaço.

As seções da entrada ficam a 96px uma da outra, ou 72px no celular. Listas, tabelas e dias são separados por linhas de 1px, sem caixa em volta. Grades de teclas usam 10 a 12px de espaço.

- **Mapa:** três colunas de teclas, ligações em SVG e a ficha à direita. Até 1180px na entrada e sempre no cheatsheet, a ficha desce para baixo das teclas. As três colunas continuam lado a lado no celular.
- **Cheatsheet e manual:** índice lateral de 220px e conteúdo com 64px entre eles. Até 900px o cheatsheet troca o índice por um seletor e o manual põe o índice no alto.
- **Grupo de comandos:** teclas em duas colunas e a ficha fixa ao lado durante a rolagem. Até 1180px a ficha fica fixa acima das teclas.
- **Editor:** ocupa a altura da tela. A lição fica à esquerda, com até metade da largura, e o exercício à direita. Até 860px as janelas ficam uma sobre a outra.
- **Impressão:** o cheatsheet vira uma folha clara em três colunas.

Os pontos de quebra das páginas são 1180, 900 e 760px. Os do editor são 1180, 860 e 600px de largura e 640 e 520px de altura.

## Elevation & Depth

A profundidade vem dos tons: grafite, tecla, ficha. Não há sombra difusa nem desfoque. Só a tecla tem uma lateral de 2px, que diminui para 1px quando apertada.

### Shadow Vocabulary

- **Lateral da tecla** (`box-shadow: 0 2px 0 #0c0f14`): `.key` e as teclas do teclado.
- **Tecla apertada** (`box-shadow: 0 1px 0 #0c0f14`, com deslocamento de 1px): estado `:active` de `.key`.
- **Contorno do botão secundário** (`box-shadow: inset 0 0 0 1.5px #8c9ab2`): somente sobre ficha, onde o preenchimento tem quase a mesma cor do fundo.

A pilha de fichas de estudo mostra mais duas bordas embaixo, em #242c38 e #1e2530, para indicar que há outras.

### Named Rules

**Regra da lateral.** A lateral de 2px pertence à tecla. Fichas, painéis, campos e botões de ação ficam planos.

## Shapes

Os cantos crescem com o tamanho da peça: 5px em `kbd`, 9px nas abas, 12px em teclas, botões, campos e blocos de código, e 16px nas fichas. As barras de progresso têm 8px de altura e canto de 4px. As teclas do teclado grande variam de 5 a 11px conforme a largura.

As ligações do mapa são curvas de 2px. As do caminho escolhido têm 4px e usam a lavanda. Os ícones são traçados em SVG, com 20px, traço de 2px e pontas redondas. São três: seta, voltar e feito.

Dentro do editor não há cantos arredondados. As janelas se separam por linhas de 1px.

## Components

### Buttons

- **Principal (`.go`):** lavanda com texto escuro, peso 600 e preenchimento de 15px por 26px. Clareia para #c3cbe9 ao passar o mouse.
- **Secundário (`.go.quiet`):** `key-up` com texto claro. Vai para #38455a ao passar o mouse e ganha contorno sobre ficha.
- **Link com seta (`.more`):** peso 600, com o ícone a 8px do texto.
- **Foco:** contorno lavanda de 2px, afastado 3px, em todos os controles das páginas.

### Keys

Todo comando ou caminho que se escolhe usa a tecla (`.key`). No mapa e no cheatsheet ela tem pelo menos 62px de altura, a letra em Fira Code e a função ao lado. Apontada, vai para `key-up`. Escolhida (`aria-pressed`), fica lavanda e em peso 600. As lições do índice usam a mesma peça e a próxima lição fica lavanda.

### Command map

Três grupos, Ação, Alcance e Alvo, com ligações entre todas as teclas. A escolha acende as teclas e desenha o caminho até a ficha em três trechos de .22s. Funciona com clique ou digitando o comando.

### Cards

A ficha traz o comando grande, o que ele faz, uma nota e o exemplo. É usada para o resultado de uma escolha, para a pilha de estudo e para o quadro do dia na prática. Preenchimento de 28px por 30px, ou 22px por 20px no celular.

### Text effect

O exemplo mostra o trecho com o cursor em lavanda. Quando o texto muda, há duas versões com as legendas "antes" e "depois", marcadas com `cut` e `new`. Quando só o cursor anda, a posição anterior fica tracejada e o cursor desliza até a nova em .55s.

### Keyboard

O teclado mostra a função de cada tecla. As já aprendidas usam `picked`, a escolhida tem contorno lavanda e as sem função ficam a 55% de opacidade. As setas andam entre as teclas. Em espaços com até 760px ficam só as letras, e a função aparece no texto abaixo.

### Inputs

Busca e seletor usam fundo `key`, borda `edge` de 1px e o mesmo canto das teclas. O texto de exemplo usa `soft`.

### Navigation

Cinco abas à direita e o nome do curso à esquerda, com linha de 1px embaixo. A aba atual tem fundo `key-up` e texto `ink`. Até 760px o nome ocupa a primeira linha e as cinco abas a segunda, todas visíveis.

### Exercise panel

O enunciado fica acima do editor, em grafite. As tarefas têm caixas de 12px que ficam lavanda quando concluídas, e a atual tem borda lavanda. Ao terminar, o fundo passa para `card` e aparecem a solução da pessoa e a de referência, com as teclas diferentes em `cut` e `new`. Em telas de toque os atalhos viram botões.

## Do's and Don'ts

### Do:

- **Use** tecla para o que se escolhe, linha para ligação ou divisória e ficha para resultado.
- **Use** #a9b4dc com texto #12161e na ação principal e deixe as outras ações em #2b3543.
- **Mostre** o efeito do comando em um trecho de texto, com o cursor visível.
- **Acompanhe** a cor com outro sinal: legenda, contagem, ícone, contorno ou `aria-pressed`.
- **Mantenha** o texto em 4,5:1 ou mais e o contorno de foco de 2px.
- **Desligue** animações e transições das páginas com `prefers-reduced-motion`.
- **Confira** cada mudança nos dois temas.

### Don't:

- **Não use** cor quente e saturada em área grande.
- **Não use** #56657a em texto.
- **Não use** Fira Code em navegação, título de página ou texto corrido das páginas comuns.
- **Não use** aparência de terminal nas páginas comuns.
- **Não ponha** lateral de tecla em fichas, campos ou botões de ação.
- **Não crie** uma segunda cor de destaque para as páginas.
