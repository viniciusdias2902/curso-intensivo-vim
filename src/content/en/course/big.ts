/** Um projeto grande o bastante para a árvore ser o caminho lento.
 *  Gerado sempre igual; a trilha do exercício está nos três arquivos escritos à mão. */
export const areas = ['billing', 'cart', 'catalog', 'coupons', 'customers', 'deliveries', 'favorites', 'notifications', 'orders', 'payments', 'promotions', 'refunds', 'reports', 'returns', 'reviews', 'search', 'sellers', 'stock', 'subscriptions', 'taxes']
export const layers = ['create', 'fetch', 'format', 'list', 'remove', 'routes', 'summarize', 'update']

const file = (area: string, layer: string, i: number) => {
  const N = area[0].toUpperCase() + area.slice(1), f = `${layer}${N}`
  return `import { database } from '../common/database.js';
import { record } from '../common/log.js';

const LIMIT_${layer.toUpperCase()} = ${20 + (i * 7) % 80};

export async function ${f}(filter, context) {
  const start = Date.now();
  const connection = await database.open(context.region);

  if (!filter) {
    throw new Error('Filter required in ${area}');
  }

  const rows = await connection.query('${area}', {
    ...filter,
    limit: LIMIT_${layer.toUpperCase()},
  });

  const valid = [];
  for (const row of rows) {
    if (row.removed) continue;
    valid.push(prepare${N}(row));
  }

  record('${area}.${layer}', Date.now() - start);
  return valid;
}

function prepare${N}(row) {
  return {
    id: row.id,
    name: row.name.trim(),
    active: row.status === 'active',
    updated: new Date(row.updated),
  };
}`
}

export const big: Record<string, string> = {
  'README.md': '# Platform\n\nTwenty areas, one team per area.\nEach folder in src is an area of the product.',
  'src/common/database.js': `export const database = {
  async open(region) {
    return connect(region);
  },
};`,
  'src/common/log.js': `export function record(event, duration) {
  console.log(event, duration);
}`,
  'src/common/dates.js': `import { TOLERANCE } from '../config/deadlines.js';

export function today() {
  return new Date();
}

export function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function expired(date) {
  return today() > addDays(date, TOLERANCE);
}`,
  'src/config/deadlines.js': `export const DELIVERY = 7;
export const RETURN = 30;

// Extra days after the expiry date.
export const TOLERANCE = 0;`,
  'src/coupons/validate.js': `import { expired } from '../common/dates.js';

export function validateCoupon(coupon, order) {
  if (order.total < coupon.minimum) {
    throw new Error('Order below the minimum');
  }
  if (expired(coupon.expiry)) {
    throw new Error('This coupon has expired');
  }
  return true;
}`,
}
areas.forEach((a, i) => layers.forEach((l, j) => { big[`src/${a}/${l}.js`] = file(a, l, i * 8 + j) }))
export const bigSize = {
  files: Object.keys(big).length,
  lines: Object.values(big).reduce((n, t) => n + t.split('\n').length, 0),
}
