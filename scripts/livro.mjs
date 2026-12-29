// Imprime o livro em PDF, um por tema e por idioma, em public/livro. Precisa do Google Chrome.
//   node scripts/livro.mjs                 todos
//   node scripts/livro.mjs dracula nord    só estes
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { paginate } from './paginas.mjs'

const OUT = 'public/livro'
mkdirSync(OUT, { recursive: true })
const ids = process.argv.slice(2), all = JSON.parse(readFileSync('src/content/temas.json', 'utf8')), themes = all.filter(t => !ids.length || ids.includes(t.id))
const server = await createServer({ server: { port: 5196 }, logLevel: 'error' })
await server.listen()
const url = server.resolvedUrls.local[0] + '#/pdf/folha'
const books = { pt: ['curso-intensivo-de-vim', 'Curso intensivo de Vim'], en: ['vim-crash-course', 'Vim Crash Course'] }
const browser = await chromium.launch({ channel: 'chrome' })

/** O Chrome não pinta as margens da folha. As duas caixas pintam, e o recuo de 2px esconde a emenda. */
const sheet = (bg, dim) => `@page { size: 560px 794px; margin: 58px 0;
  @top-center { content: ''; width: 100%; background: ${bg}; margin-bottom: -2px; }
  @bottom-center { content: counter(page); width: 100%; background: ${bg}; margin-top: -2px; color: ${dim}; font: 12px 'Hanken Grotesk'; } }
@page capa { margin: 0; }`

/** A página de cada âncora. O Chrome não comprime os objetos do PDF, só o conteúdo das páginas. */
function pagesOf(pdf) {
  const text = pdf.toString('latin1'), objects = new Map([...text.matchAll(/(?:^|\n)(\d+) 0 obj\n?([^]*?)endobj/g)].map(m => [m[1], m[2]]))
  const order = []
  const walk = id => { const kids = /\/Kids \[([^\]]*)\]/.exec(objects.get(id)); if (kids) for (const [, k] of kids[1].matchAll(/(\d+) 0 R/g)) walk(k); else order.push(id) }
  walk(/\/Pages (\d+) 0 R/.exec(text)[1])
  return { count: order.length, at: Object.fromEntries([...text.matchAll(/\/([\w-]+) \[(\d+) 0 R \/XYZ/g)].map(m => [m[1], order.indexOf(m[2]) + 1])) }
}

const shown = {}
async function print([theme, lang]) {
  const [file, title] = books[lang]
  const context = await browser.newContext({ viewport: { width: 700, height: 900 } })
  await context.addInitScript(([t, l]) => { localStorage.setItem('curso-vim-tema', t); localStorage.setItem('curso-vim-idioma', l) }, [theme.id, lang])
  const page = await context.newPage()
  await page.goto(url)
  await page.locator('.book').waitFor({ timeout: 10_000 })
  await page.evaluate(() => document.fonts.ready)
  // No papel o site troca para o tema branco: aqui vale o escolhido.
  await page.emulateMedia({ media: 'screen' })
  const [bg, dim] = await page.evaluate(() => ['--bg-main', '--fg-dim'].map(v => getComputedStyle(document.documentElement).getPropertyValue(v)))
  await page.addStyleTag({ content: sheet(bg, dim) })
  await page.evaluate(t => { document.title = t }, `${title} (${theme.name})`)
  // Um trecho mais largo que a folha faz o Chrome encolher o livro inteiro.
  const wide = await page.evaluate(() => { const r = document.querySelector('.book').getBoundingClientRect(); return [...document.querySelectorAll('.book *')].filter(e => e.getBoundingClientRect().right > r.right + 1).map(e => e.closest('[id]')?.id + ': ' + e.textContent.slice(0, 50)) })
  if (wide.length) throw new Error('não cabe na folha: ' + wide.join('\n'))
  // 794 de altura menos as duas margens, com uma folga para o arredondamento.
  const sizes = await page.evaluate(paginate, 794 - 2 * 58 - 2)
  const make = () => page.pdf({ printBackground: true, preferCSSPageSize: true, outline: true, tagged: true })
  // A primeira passada diz em que página cai cada capítulo. A segunda sai com o sumário preenchido.
  const { at } = pagesOf(await make())
  const opens = await page.evaluate(() => [...document.querySelectorAll('.book > article.opens')].map(a => a.id))
  opens.slice(1).forEach((id, i) => { if (at[id] - at[opens[i]] !== sizes[i]) throw new Error(`${lang} ${theme.id}: a parte ${i + 1} ocupou ${at[id] - at[opens[i]]} páginas e a conta era ${sizes[i]}`) })
  await page.evaluate(at => document.querySelectorAll('[data-page]').forEach(e => {
    if (!at[e.dataset.page]) throw new Error('sem página: ' + e.dataset.page)
    e.textContent = at[e.dataset.page]
  }), at)
  const pdf = await make(), done = pagesOf(pdf)
  if (JSON.stringify(done.at) !== JSON.stringify(at)) throw new Error(`${lang} ${theme.id}: o sumário mudou de lugar ao ser preenchido`)
  if (shown[lang] && shown[lang] !== done.count) throw new Error(`${lang} ${theme.id}: ${done.count} páginas, e os outros têm ${shown[lang]}`)
  shown[lang] = done.count
  writeFileSync(`${OUT}/${file}-${theme.id}.pdf`, pdf)
  console.log(`${lang} ${theme.id}: ${done.count} páginas, ${Math.round(pdf.length / 1024)} KB`)
  await context.close()
}
const queue = Object.keys(books).flatMap(lang => themes.map(t => [t, lang]))
try { await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) await print(queue.shift()) })) }
finally { await browser.close(); await server.close() }
