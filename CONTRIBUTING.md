# Como contribuir

1. Leia [docs/ARQUITETURA.md](docs/ARQUITETURA.md).
2. Rode `npm test` antes de abrir o pull request. Precisa do Google Chrome instalado.
3. Se mudou lições, exercícios ou jogos, rode `npm run nvim:dados` e `npm run test:nvim`, que precisa do Neovim, do ripgrep e do fd.
4. Se mudou um exemplo do cheatsheet, rode `npm run efeitos`.
5. Se mudou um tema em `scripts/temas.mjs`, rode `npm run temas` e `node scripts/images.mjs --temas`.
6. Todo exercício ou jogo novo precisa de `sol`, a solução que o teste digita.

## Texto das lições

- Técnico e direto, com cada termo explicado na primeira vez que aparece.
- Se o comportamento aqui for diferente do Vim original, diga isso no texto. Confira no `:help`.

Os textos daqui evitam frases de efeito, usam pouco travessão e dispensam a vírgula antes de "e" quando ela não faz falta. É o estilo de quem escreveu o curso, não uma exigência: escreva do seu jeito, desde que fique claro.
