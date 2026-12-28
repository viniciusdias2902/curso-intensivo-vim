# Curso intensivo de Vim

Curso interativo de Vim em português que roda inteiro no navegador. Tem lições, exercícios em um editor Vim de verdade, explorador de arquivos e jogos para continuar praticando depois do curso. Não é preciso instalar nem configurar nada.

As 21 lições estão divididas em sete dias de uns 40 minutos, mas cada pessoa pode seguir no próprio ritmo.

## O que tem

- **Curso:** modos, movimentos, operadores, objetos de texto, busca, arquivos, macros e um projeto final. São 100 exercícios.
- **Prática:** dez jogos cronometrados (dez rodadas ou 60 segundos), um desafio por dia igual para todo mundo, a Maré, golfe e revisão dos exercícios em que você gastou mais teclas.
- **Editor livre:** um projeto com vários arquivos para mexer.
- **Navegação por Vim:** as lições, o índice e o explorador são buffers. O mouse funciona nas duas primeiras lições e depois é desligado (`:set mouse=a` religa).

O explorador e os atalhos com Espaço seguem o snacks.nvim e o LazyVim. O tema é o Modus Vivendi.

## Rodar

Precisa do Node 22.12 ou mais novo.

```sh
npm install
npm run dev            # abre no navegador
npm run build          # gera dist/
npm run test:unit      # testes do motor
npm run test:browser   # digita todos os exercícios no Google Chrome
```

## Documentação

- [Arquitetura](docs/ARQUITETURA.md): camadas, fluxo de uma tecla e como criar exercícios e jogos.
- [Hospedagem](docs/HOSPEDAGEM.md): servidor, esteira de release e segredos.
- [Como contribuir](CONTRIBUTING.md)

## Privacidade

O progresso fica no `localStorage` do navegador. O site não tem servidor de aplicação, conta, cookie nem métrica.

## Créditos

- Editor: [CodeMirror 6](https://codemirror.net) com [codemirror-vim](https://github.com/replit/codemirror-vim).
- Cores: [Modus Vivendi](https://github.com/protesilaos/modus-themes), de Protesilaos Stavrou.
- Fonte: [Fira Code](https://github.com/tonsky/FiraCode) na versão da [Nerd Fonts](https://github.com/ryanoasis/nerd-fonts), licença OFL.
- Teclas do explorador: [snacks.nvim](https://github.com/folke/snacks.nvim).

Licença [MIT](LICENSE).
