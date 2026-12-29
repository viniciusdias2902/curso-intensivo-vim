/** O projeto dos dias 6 e 7 e do editor livre, em inglês. */
export const shop: Record<string, string> = {
  'README.md': `# Shop

A sample shopping cart.

- src/app.js draws the page
- src/cart.js keeps the items
- src/util.js formats values`,
  'index.html': `<!doctype html>
<html lang="en">
  <head>
    <title>Shop</title>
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
  'src/app.js': `import { Cart } from './cart.js';
import { money } from './util.js';

const cart = new Cart();

cart.add({ name: 'Mug', price: 35, quantity: 2 });
cart.add({ name: 'Notebook', price: 18, quantity: 1 });

function draw() {
  const app = document.getElementById('app');
  app.innerHTML = cart.items
    .map((item) => \`<p class="item">\${item.name}: \${money(item.price)}</p>\`)
    .join('');
  app.innerHTML += \`<strong>\${money(cart.total())}</strong>\`;
}

draw();`,
  'src/cart.js': `import { sum } from './util.js';

export class Cart {
  constructor() {
    this.items = [];
  }

  add(item) {
    this.items.push(item);
  }

  remove(name) {
    this.items = this.items.filter((item) => item.name !== name);
  }

  total() {
    return sum(this.items.map((item) => item.price * item.quantity));
  }
}`,
  'src/util.js': `export function money(value) {
  return '$' + value.toFixed(2);
}

export function sum(numbers) {
  return numbers.reduce((a, b) => a + b, 0);
}`,
  'tests/cart.test.js': `import { Cart } from '../src/cart.js';

test('sums the items', () => {
  const cart = new Cart();
  cart.add({ name: 'Pencil', price: 3, quantity: 4 });
  expect(cart.total()).toBe(12);
});`,
}
