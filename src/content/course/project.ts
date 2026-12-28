/** O projeto dos dias 6 e 7 e do editor livre. */
export const shop: Record<string, string> = {
  'README.md': `# Loja

Carrinho de compras de exemplo.

- src/app.js monta a tela
- src/carrinho.js guarda os itens
- src/util.js formata valores`,
  'index.html': `<!doctype html>
<html lang="pt-BR">
  <head>
    <title>Loja</title>
    <link rel="stylesheet" href="styles.css">
  </head>
  <body>
    <main id="app"></main>
    <script type="module" src="src/app.js"></script>
  </body>
</html>`,
  'styles.css': `body {
  margin: 0;
  color: black;
}

.item {
  padding: 8px;
}`,
  'src/app.js': `import { Carrinho } from './carrinho.js';
import { moeda } from './util.js';

const carrinho = new Carrinho();

carrinho.adicionar({ nome: 'Caneca', preco: 35, quantidade: 2 });
carrinho.adicionar({ nome: 'Caderno', preco: 18, quantidade: 1 });

function desenhar() {
  const app = document.getElementById('app');
  app.innerHTML = carrinho.itens
    .map((item) => \`<p class="item">\${item.nome}: \${moeda(item.preco)}</p>\`)
    .join('');
  app.innerHTML += \`<strong>\${moeda(carrinho.total())}</strong>\`;
}

desenhar();`,
  'src/carrinho.js': `import { somar } from './util.js';

export class Carrinho {
  constructor() {
    this.itens = [];
  }

  adicionar(item) {
    this.itens.push(item);
  }

  remover(nome) {
    this.itens = this.itens.filter((item) => item.nome !== nome);
  }

  total() {
    return somar(this.itens.map((item) => item.preco * item.quantidade));
  }
}`,
  'src/util.js': `export function moeda(valor) {
  return 'R$ ' + valor.toFixed(2).replace('.', ',');
}

export function somar(numeros) {
  return numeros.reduce((a, b) => a + b, 0);
}`,
  'tests/carrinho.test.js': `import { Carrinho } from '../src/carrinho.js';

test('soma os itens', () => {
  const carrinho = new Carrinho();
  carrinho.adicionar({ nome: 'Lápis', preco: 3, quantidade: 4 });
  expect(carrinho.total()).toBe(12);
});`,
}
