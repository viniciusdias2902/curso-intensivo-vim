# Arquitetura

O site é estático. O motor (editor Vim, arquivos, exercícios) é TypeScript sem framework e o React só desenha a tela a partir de um retrato do estado.

## Camadas

Cada camada importa apenas as que estão acima dela.

| Pasta | Responsabilidade |
|---|---|
| `src/core` | Funções puras e tipos: teclas, texto das lições, comparação com o alvo e entre soluções, sorteio com semente, dias seguidos. Também o progresso salvo, em um TanStack Store. |
| `src/editor` | Tudo o que depende do CodeMirror e da biblioteca de Vim: numeração relativa, desfazer, lista de saltos, teclas mortas, tema. As correções na biblioteca ficam aqui. |
| `src/workspace` | Projeto em memória: `files` (sistema de arquivos), `search` (busca e definição), `explorer` (barra lateral) e `workspace` (buffers). Fala com a tela pela interface `Host`. |
| `src/activities` | O que ocupa a janela da direita. `Round` é um exercício. `Exercises`, `Sprint`, `Tide` e `Free` implementam `Activity`. |
| `src/content` | Lições em Markdown, exercícios e jogos. Não tem lógica de tela. |
| `src/pages` | Funções que devolvem uma `Page`: um texto para a esquerda e, se houver, uma atividade para a direita. |
| `src/app` | `Session` liga motor e tela. Também o teclado, o mouse, os comandos `:`, o menu do Espaço e as rotas (TanStack Router). |
| `src/components` | Componentes React. Leem o retrato com `useUi`. |

Uma exceção: `core/progress` usa `createStore`, do TanStack Store, que não depende de componentes.

## Caminho de uma tecla

1. `app/keyboard` recebe a tecla antes de todos e decide se ela é do site (Espaço, Ctrl-w, explorador, atividade encerrada). Se não for, segue para a biblioteca de Vim.
2. O editor muda e chama `host.changed()`.
3. No próximo quadro, a `Session` chama `activity.check()`, que decide se o exercício terminou.
4. A `Session` publica um novo retrato em `app/ui`.
5. Só os componentes cuja parte do retrato mudou são redesenhados.

As outras páginas ficam fora disso: entrada (`#/inicio`), curso (`#/`), prática (`#/pratica`), exercícios por dia, cheatsheet, fichas, Neovim e perguntas. São HTML comum dentro de `components/Site.tsx`, sem `Session`, então mouse, rolagem e atalhos são os do navegador. `src/app/motions.ts` acrescenta os motions do Vim: `j` e `k` vão ao item mais próximo à vista ou rolam a página. O editor só aparece nas lições, nos jogos e no editor livre. As cores ficam em `styles/themes.css`, um bloco por tema. Quem abre o endereço sem caminho cai na entrada. Os textos ficam em `src/content` (`neovim.md`, `cheatsheet.md`, `perguntas.md`). No `neovim.md`, um trecho entre `::: windows` e `:::` só aparece para quem usa esse sistema, e `::: macos linux` vale para os dois. Os itens de `resources.ts` aparecem como "em breve" até terem um `href`.

O CodeMirror cuida do próprio HTML. O React cria os elementos vazios das janelas uma vez e não mexe no interior deles.

## Os idiomas

O português é a versão de referência. `src/core/lang.ts` escolhe o idioma uma vez, ao carregar: a escolha guardada ou, sem ela, o idioma do navegador. Trocar recarrega a página. Os textos curtos da tela usam `tr('português', 'inglês')` no próprio lugar. Os conteúdos longos têm uma versão em `src/content/en`, com os mesmos nomes de arquivo.

O progresso é um só para os dois idiomas, porque a chave é o id do exercício. Por isso as duas versões precisam ter os mesmos exercícios, na mesma ordem. `test/unit/idiomas.test.ts` confere isso e as seções de cada lição. Fora do navegador, `IDIOMA=en` escolhe o inglês. No Neovim, `lua/curso/lang.lua` faz esse papel e `CURSO_IDIOMA=en` serve para testar.

## O PDF

`npm run livro` abre a página `#/pdf/folha` no Chrome e a imprime em PDF, uma vez por tema e por idioma, em `public/livro`. Para gerar só alguns, passe os ids: `npm run livro -- dracula nord`. Os PDFs não entram no repositório: o CI os gera antes do build. Em desenvolvimento, os links de `#/pdf` só funcionam depois desse comando.

O texto é o das lições. `src/content/livro.ts` guarda o que muda no papel e quais comandos do cheatsheet aparecem em cada capítulo, cada um logo depois do trecho que o apresenta. Se uma lição mudar e um trecho a trocar não existir mais, um teste falha. O script imprime duas vezes: a primeira descobre a página de cada capítulo e a segunda sai com o sumário preenchido.

As quebras de página não ficam por conta do Chrome. `scripts/paginas.mjs` mede os blocos e escolhe onde cada página termina, sem partir tabela, exemplo ou exercício, sem deixar um título sozinho no pé e evitando páginas quase vazias no fim de uma parte.

## Os temas

`scripts/temas.mjs` tem a lista dos temas, com as poucas cores que definem cada um, e calcula as outras: superfícies das páginas, marcações, diferenças. `npm run temas` grava `src/styles/themes.css`, `src/content/temas.json`, `docs/TEMAS.md` e, para o Neovim, `colors/` e `lua/temas/` em `nvim/` e em `config/`. Para criar um tema, acrescente um item à lista, rode `npm run temas` e depois `node scripts/images.mjs --temas`, que refaz a foto da página de entrada em cada tema.

As cores de código são as do projeto original e só mudam se ficarem abaixo de 3:1. O resto do texto tem pelo menos 4,5:1. `test/unit/theme.test.ts` confere os dois limites e se os arquivos gerados estão em dia.

No site, quem decide é o atributo `data-theme`, que um script no `index.html` define antes de a página aparecer. `src/app/theme.ts` guarda a escolha. Sem uma, vale o Modus Vivendi ou o Modus Operandi, conforme o sistema. No Neovim, `colorscheme modus` faz o mesmo com o fundo do terminal.

Os trechos de código fora do editor usam as mesmas cores: `tokenize`, em `src/editor/highlight.ts`, passa pelo analisador do CodeMirror e `src/core/shell.ts` cuida dos comandos de terminal do manual.

## O cheatsheet

`src/content/comandos.ts` tem os comandos, a explicação de cada letra e um trecho de exemplo com o cursor marcado por `¦`. O antes e depois não é escrito à mão: `npm run efeitos` executa cada exemplo em um Neovim limpo e grava `src/content/efeitos.json`. Rode depois de mudar um exemplo. O CI recusa o arquivo desatualizado.

`src/content/cheatsheet.md` é a folha impressa e também o cheatsheet da versão para Neovim. Um teste confere se todo comando dela existe em `comandos.ts`.

## Criar uma lição ou um exercício

O texto fica em `src/content/lessons/<dia>-<lição>.md` e os exercícios em `src/content/course/day<dia>.ts`. O formato do exercício depende dos campos:

- `target`: o texto precisa ficar igual ao alvo.
- `targets`: o cursor precisa passar pelas marcas, em ordem.
- `tasks`: um projeto com arquivos e uma lista de tarefas.

`sol` é obrigatório. É a solução de referência, em notação Vim (`ciwnovo<Esc>`). O teste no navegador a digita e o número de teclas dela vira a referência mostrada na tela.

O id de um exercício vem da posição (`4-1-3`) e é a chave do progresso salvo. Acrescente exercícios no fim da lista para não trocar os ids dos outros.

## Criar um jogo

**De rodadas:** acrescente um item em `src/content/practice/games.ts`. A função `make(i, rng)` devolve um exercício. Sorteie só com `rng`, porque o desafio do dia depende disso. O jogo aparece sozinho na página de prática, nos dois modos de tempo e no desafio.

**De outro tipo:** implemente `Activity` (veja `activities/tide.ts`), crie a página em `src/pages/practice.ts` e a rota em `src/app/router.tsx`.

## A versão para Neovim

A pasta `nvim/` é uma configuração completa do Neovim, aberta com `NVIM_APPNAME`. O conteúdo não é escrito duas vezes: `npm run nvim:dados` gera `nvim/dados.json` e `nvim/dados-en.json` a partir das lições, dos exercícios e dos jogos do site. Rode depois de mudar qualquer um deles. O CI recusa o arquivo desatualizado.

| Arquivo | Responsabilidade |
|---|---|
| `src/content/nvim.ts`, `src/content/en/nvim.ts` | O que difere do site: trechos das lições, dicas e soluções. |
| `lua/curso/init.lua` | Liga as partes: opções, eventos, teclado e mouse. |
| `lua/curso/lang.lua` | O idioma: a escolha guardada ou o do sistema, e `tr` para os textos da tela. |
| `lua/curso/pages.lua` | As páginas, como em `src/pages`. |
| `lua/curso/activity.lua`, `round.lua` | Exercícios em sequência, rodadas contra o relógio e um exercício em jogo. |
| `lua/curso/project.lua` | Pasta temporária com os arquivos, snacks.nvim e `gd`. |
| `lua/curso/solution.lua` | A comparação entre a solução da pessoa e a de referência. É a versão em Lua de `src/core/solution.ts`: mude as duas juntas. |
| `lua/curso/tasks.lua` | As conferências dos exercícios com arquivos. Também existem no site: ao mudar as `tasks` de um exercício, mude aqui também. |
| `lua/temas/`, `lua/curso/theme.lua` | Os temas, as cores próprias do curso, o menu e a escolha da pessoa. |
| `lua/curso/screen.lua`, `text.lua`, `statusline.lua`, `leader.lua` | Janelas, texto com estilo, barra e menu do Espaço. |

Os jogos sorteiam as rodadas no site. No Neovim, cada um usa 40 rodadas já sorteadas pelo script.

O snacks.nvim é baixado na primeira abertura, em uma versão fixa (`VERSION`, em `project.lua`).

## A configuração sem o curso

A pasta `config/` é uma configuração comum de Neovim, para quem terminou o curso. Não usa nada de `nvim/` e pede o Neovim 0.13. `test/nvim/config.lua` confere se ela abre sem erros.

## Testes

- `test/unit`: funções puras, sistema de arquivos e geradores dos jogos (Vitest).
- `test/browser/exercises.mjs`: digita a solução de cada exercício e jogo no Chrome. Aceita um filtro: `node test/browser/exercises.mjs 4-1`. Com `IDIOMA=en`, testa os exercícios em inglês.
- `test/browser/interface.mjs`: comportamento do site. Grava capturas em `test/shots`.
- `test/nvim/exercises.lua`: digita a solução de cada exercício e jogo em um Neovim de verdade. Aceita um filtro: `npm run test:nvim -- 4-1`.

Com `?teste` na URL, a página expõe `window.curso` para os testes.
