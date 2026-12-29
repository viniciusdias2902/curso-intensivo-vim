<img src="src/assets/icon/icon.svg" width="96" alt="Ícone: o cursor em bloco sobre a letra v e a barra de modo">

# Curso intensivo de Vim

**In English:** [Vim Crash Course](https://vim.viniciusdias.tech) is an interactive course with lessons, exercises and games, in a Vim editor that runs in the browser. The site follows the language of your system and has a button to change it. There is also a [PDF](https://vim.viniciusdias.tech/#/pdf) and a version that runs inside Neovim.

[![Testes](https://github.com/viniciusdias2902/curso-intensivo-vim/actions/workflows/ci.yml/badge.svg)](https://github.com/viniciusdias2902/curso-intensivo-vim/actions/workflows/ci.yml)
[![Versão](https://img.shields.io/github/v/release/viniciusdias2902/curso-intensivo-vim?label=vers%C3%A3o)](https://github.com/viniciusdias2902/curso-intensivo-vim/releases)
[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-blue)](LICENSE)

**Abra em [vim.viniciusdias.tech](https://vim.viniciusdias.tech).**

Curso interativo de Vim em português que roda inteiro no navegador. Tem lições, exercícios em um editor Vim de verdade, explorador de arquivos e jogos para continuar praticando depois do curso. Não é preciso instalar nem configurar nada.

![Página de entrada, com o mapa que combina operador, alcance e objeto em um comando](docs/imagens/entrada.png)

As 21 lições estão divididas em sete dias de uns 40 minutos, mas cada pessoa pode seguir no próprio ritmo.

![Dois exercícios resolvidos com objetos de texto e bloco visual, seguidos de uma partida do jogo Salto relativo](docs/imagens/demonstracao.gif)

## Como funciona

A tela tem duas janelas. À esquerda fica a lição e à direita um editor com o exercício, que confere o resultado enquanto você digita. Embaixo aparece como o texto deve ficar, com as diferenças marcadas.

![Lição sobre blocos à esquerda e exercício em andamento no modo Insert à direita](docs/imagens/licao.png)

Cada exercício mostra quantas teclas você usou e quantas a solução de referência usa. `Espaço d` mostra uma dica e `Espaço s` mostra a solução. No fim, a sua solução aparece ao lado da de referência, com os trechos em que elas diferem.

O texto da lição e o explorador também são buffers, então `j`, `k`, `/` e `Enter` funcionam neles. Dentro do curso, o mouse serve para as duas primeiras lições e depois é desligado. `:set mouse=a` liga de novo. As outras páginas do site são comuns e aceitam mouse sempre, mas também se navegam com `j`, `k`, `gg`, `/`, `gt` e outras teclas do Vim. `?` mostra a lista.

O tema padrão é o Modus Vivendi, ou o Modus Operandi se o sistema estiver no modo claro. O botão no alto da página ou `Espaço c`, dentro do curso, abrem a lista com 18 temas: Monokai, Dracula, Gruvbox, Solarized, Nord, One, Tokyo Night, Catppuccin, Rosé Pine e o Grafite, feito para este curso. `:colorscheme dracula` também funciona.

O curso também existe como um livro curto em [PDF](https://vim.viniciusdias.tech/#/pdf), em português e em inglês, para baixar em qualquer um dos temas.

O site, os exercícios e a versão para Neovim estão em português e em inglês. O idioma inicial é o do sistema. O botão no alto da página ou `Espaço o`, dentro do curso, trocam.

![Menu de temas aberto, com o Dracula aplicado à página](docs/imagens/temas.png)

## No seu Neovim

O curso também roda dentro do Neovim, com as mesmas lições, exercícios e jogos, em arquivos reais e com o snacks explorer. Precisa do Neovim 0.10 ou mais novo, do git, do ripgrep e do fd:

```sh
git clone --depth 1 https://github.com/viniciusdias2902/curso-intensivo-vim ~/.config/curso-vim
NVIM_APPNAME=curso-vim/nvim nvim
```

Para abrir direto nos exercícios, sem o texto das lições, use `nvim '+Curso /pratica/dias'` com o mesmo `NVIM_APPNAME`. A pasta [`config`](config) é uma configuração de Neovim para o dia a dia, sem o curso.

A configuração do curso é separada e não altera a sua. O [tutorial](https://vim.viniciusdias.tech/#/neovim) explica como instalar o Neovim no macOS, no Ubuntu, no Arch, no Fedora e no Windows, com ou sem WSL. A página mostra só os passos do seu sistema e deixa escolher outro.

## O curso

| Dia | Assunto | O que se aprende |
| --- | --- | --- |
| 1 | Modos e movimento básico | os modos do Vim, `hjkl`, `i` `a` `o`, desfazer |
| 2 | Movimentos | palavras, `f` e `t`, saltos verticais, números relativos |
| 3 | Operadores | `d` `c` `y` com movimentos, copiar e colar, registradores, o ponto |
| 4 | Objetos de texto e seleção | `ciw`, `di(`, `dap`, modo Visual e bloco |
| 5 | Busca e substituição | `/`, `*`, `:s`, mudar uma ocorrência e repetir com o ponto |
| 6 | Arquivos | explorador, janelas, busca no projeto, `gd` |
| 7 | Macros e projeto final | gravar e repetir macros, comandos menores e uma tarefa completa |

São 21 lições e 100 exercícios.

![Lista das lições, com o progresso de cada uma](docs/imagens/indice.png)

### Cheatsheet

O [cheatsheet](https://vim.viniciusdias.tech/#/cheatsheet) foi feito para decorar. Cada comando mostra o texto antes e depois e explica de onde vem a letra. O teclado acende as teclas das lições concluídas e as [fichas](https://vim.viniciusdias.tech/#/cheatsheet/treino) escondem a resposta para você testar a memória. Ao imprimir, sai uma folha resumida.

![Cheatsheet: comandos de objetos de texto e a ficha do i( com o texto antes e depois](docs/imagens/cheatsheet.png)

### Explorar um projeto

O explorador e os atalhos com Espaço seguem o snacks.nvim e o LazyVim, então servem também no Neovim. Um dos exercícios usa um projeto de 166 arquivos para treinar a leitura de código desconhecido.

![Explorador de arquivos ao lado do código](docs/imagens/explorador.png)

![Busca por texto em todos os arquivos do projeto](docs/imagens/busca.png)

## A prática

A área de prática não depende de ter feito o curso.

- **Jogos contra o relógio:** dez jogos, em partidas de dez rodadas ou de 60 segundos.
- **Desafio do dia:** as mesmas dez rodadas para todo mundo, com contagem de dias seguidos.
- **Maré:** linhas de lixo entram no arquivo cada vez mais rápido e você precisa apagá-las.
- **Golfe:** chegar ao mesmo resultado com menos teclas.
- **Exercícios por dia:** todos os exercícios de um dia em sequência, sem o texto das lições.
- **Revisão:** volta aos exercícios em que você gastou mais teclas do que a referência.
- **Editor livre:** um projeto com vários arquivos para mexer.

![Lista de jogos com os recordes](docs/imagens/pratica.png)

![Maré: linhas de lixo marcadas em vermelho no meio do texto](docs/imagens/mare.png)

## Rodar

Precisa do Node 22.12 ou mais novo.

```sh
npm install
npm run dev            # abre no navegador
npm run build          # gera dist/
npm run test:unit      # testes do motor
npm run test:browser   # digita todos os exercícios no Google Chrome
npm run test:nvim      # digita todos os exercícios no Neovim
npm run nvim:dados     # atualiza o conteúdo da versão para Neovim
npm run livro          # imprime o curso em PDF, nos dois idiomas, em public/livro (precisa do Google Chrome)
npm run efeitos        # refaz o antes e depois do cheatsheet (precisa do Neovim)
node scripts/images.mjs # refaz as imagens deste README (precisa do ffmpeg)
```

## Documentação

- [Arquitetura](docs/ARQUITETURA.md): camadas, fluxo de uma tecla e como criar exercícios e jogos.
- [Hospedagem](docs/HOSPEDAGEM.md): servidor, esteira de release e segredos.
- [Como contribuir](CONTRIBUTING.md)

## Privacidade

O progresso fica no `localStorage` do navegador ou, na versão para Neovim, em um arquivo na sua máquina. O site não tem servidor de aplicação, conta, cookie nem métrica.

## Créditos

- Editor: [CodeMirror 6](https://codemirror.net) com [codemirror-vim](https://github.com/replit/codemirror-vim).
- Temas: a autoria e a licença de cada um estão em [docs/TEMAS.md](docs/TEMAS.md).
- Fonte: [Fira Code](https://github.com/tonsky/FiraCode) na versão da [Nerd Fonts](https://github.com/ryanoasis/nerd-fonts), licença OFL, no editor. [Hanken Grotesk](https://github.com/marcologous/hanken-grotesk), licença OFL, no resto do site.
- Teclas do explorador: [snacks.nvim](https://github.com/folke/snacks.nvim).

Licença [MIT](LICENSE).
