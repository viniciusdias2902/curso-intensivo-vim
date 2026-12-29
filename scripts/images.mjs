// Refaz as imagens do README em docs/imagens. Precisa do Google Chrome e do ffmpeg.
//   node scripts/images.mjs
//   node scripts/images.mjs --temas   só as fotos da página de entrada, uma por tema
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

const OUT = 'docs/imagens'
mkdirSync(OUT, { recursive: true })
const server = await createServer({ server: { port: 5197 }, logLevel: 'error' })
await server.listen()
const url = server.resolvedUrls.local[0] + '?teste'
const browser = await chromium.launch({ channel: 'chrome' })

// Progresso de quem está no meio do curso.
const lessons = { '1-1': 6, '1-2': 4, '1-3': 5, '2-1': 5, '2-2': 5, '2-3': 5, '3-1': 6, '3-2': 5 }
const done = Object.fromEntries(Object.entries(lessons).flatMap(([l, n]) => Array.from({ length: n }, (_, i) => [`${l}-${i + 1}`, 9])))
const saved = JSON.stringify({ done, best: { salto: 29000, mira: 21000, troca: 38000 }, best60: { salto: 22 }, recent: { salto: [4100, 3500, 2900] }, tide: 41 })
const names = { Esc: 'Escape', CR: 'Enter', Space: 'Space', Tab: 'Tab' }

async function open(path, scale, theme, locale = 'pt-BR') {
  const context = await browser.newContext({ locale, viewport: { width: 1280, height: 800 }, colorScheme: 'dark', deviceScaleFactor: scale })
  await context.addInitScript(s => localStorage.setItem('vim-em-sete-dias', s), saved)
  if (theme) await context.addInitScript(t => localStorage.setItem('curso-vim-tema', t), theme)
  const page = await context.newPage()
  const wait = ms => page.waitForTimeout(ms)
  const go = async p => { await page.evaluate(p => curso.go(p), p); await wait(250) }
  const start = async i => { await page.evaluate(i => curso.start(i), i); await wait(150) }
  const type = async (keys, each) => {
    for (const t of await page.evaluate(s => curso.tokens(s), keys)) {
      const m = /^<(.+)>$/.exec(t)
      await page.keyboard.press(!m ? (t === ' ' ? 'Space' : t) : m[1].startsWith('C-') ? 'Control+' + m[1].slice(2) : names[m[1]])
      await wait(40)
      await each?.()
    }
  }
  await page.goto(`${url}#${path}`)
  // As páginas comuns não têm editor.
  if (/^\/(licao|livre|pratica\/.)/.test(path)) await page.waitForFunction(() => window.curso)
  await page.evaluate(() => document.fonts.ready)
  await wait(300)
  return { page, go, start, type, wait, close: () => context.close() }
}

const shot = async (name, path, act) => {
  const p = await open(path, 2)
  await act?.(p)
  await p.wait(150)
  await p.page.screenshot({ path: `${OUT}/${name}.png` })
  await p.close()
}

async function demo() {
  const dir = mkdtempSync(join(tmpdir(), 'curso-vim-')), frames = []
  const p = await open('/licao/4-1', 1)
  const frame = async (ms = 180) => { const f = join(dir, `${frames.length}.png`); await p.page.screenshot({ path: f }); frames.push([f, ms]) }
  const solve = async (i, end = 1300) => {
    await p.start(i); await frame(900)
    await p.type(await p.page.evaluate(() => curso.state().sol), () => frame())
    await p.wait(150); await frame(end)
  }
  await solve(1)
  await p.go('/licao/4-3'); await solve(2)
  await p.go('/pratica/salto'); await frame(700)
  for (let r = 0; r < 4; r++) { await p.type(await p.page.evaluate(() => curso.state().sol), () => frame(220)); await p.wait(250); await frame(450) }
  await p.close()
  // O último quadro entra duas vezes: o ffmpeg ignora a duração do final da lista.
  const list = frames.map(([f, ms]) => `file '${f}'\nduration ${ms / 1000}`).join('\n') + `\nfile '${frames.at(-1)[0]}'\n`
  writeFileSync(join(dir, 'list.txt'), list)
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', join(dir, 'list.txt'),
    '-vf', 'split[a][b];[a]palettegen=max_colors=64:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle', '-fps_mode', 'vfr', `${OUT}/demonstracao.gif`])
  rmSync(dir, { recursive: true })
}

/** A foto da página de entrada: um exercício resolvido, com as duas soluções lado a lado. */
async function entrance([theme, folder]) {
  const p = await open('/licao/1-3', 2, theme, folder ? 'en-US' : 'pt-BR')
  await p.page.setViewportSize({ width: 1220, height: 560 })
  await p.start(0); await p.type('$a;<Esc>jA;<Esc>'); await p.wait(300)
  // Só a janela do exercício: inteira, a tela fica ilegível no tamanho em que a página a mostra.
  const task = await p.page.locator('.task').boundingBox(), goal = await p.page.locator('.target').boundingBox()
  const png = (await p.page.screenshot({ clip: { x: task.x, y: task.y, width: task.width, height: goal.y - task.y } })).toString('base64')
  // O próprio Chrome converte: nem todo ffmpeg grava WebP.
  const webp = await p.page.evaluate(async png => {
    const image = await createImageBitmap(await (await fetch('data:image/png;base64,' + png)).blob())
    const canvas = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height })
    canvas.getContext('2d').drawImage(image, 0, 0)
    return canvas.toDataURL('image/webp', 0.9).split(',')[1]
  }, png)
  writeFileSync(`src/assets/exercicio/${folder}${theme}.webp`, Buffer.from(webp, 'base64'))
  await p.close()
}

mkdirSync('src/assets/exercicio/en', { recursive: true })
const themes = JSON.parse(readFileSync('src/content/temas.json', 'utf8')).map(t => t.id), jobs = ['', 'en/'].flatMap(folder => themes.map(t => [t, folder]))
// Uma foto por tema e por idioma, seis de cada vez.
const photos = async () => { while (jobs.length) await Promise.all(jobs.splice(0, 6).map(entrance)) }

await photos()
if (!process.argv.includes('--temas')) await Promise.all([
  shot('entrada', '/inicio'),
  shot('temas', '/cheatsheet', async p => { await p.page.locator('.theme').click(); await p.page.locator('[data-id=dracula]').focus() }),
  shot('cheatsheet', '/cheatsheet', async p => { await p.page.locator('#objetos').evaluate(e => e.scrollIntoView()); await p.page.locator('#objetos .key').nth(4).click(); await p.wait(700) }),
  shot('indice', '/'),
  shot('licao', '/licao/4-2', async p => { await p.start(0); await p.type('<C-w>lci{ret') }),
  shot('explorador', '/licao/6-3', async p => { await p.start(3); await p.type('<Space>eggj') }),
  shot('busca', '/licao/6-3', async p => { await p.start(4); await p.type('<Space>/cupom') }),
  shot('pratica', '/pratica'),
  shot('mare', '/pratica/mare', async p => { await p.page.evaluate(() => { curso.pace.first = curso.pace.floor = 200 }); await p.go('/pratica/dia'); await p.go('/pratica/mare'); await p.type('j'); await p.wait(750) }),
  demo(),
])
await browser.close()
await server.close()
