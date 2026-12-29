// Digita a solução de referência de cada exercício e de cada jogo num Chrome de verdade
// e confere que ele termina. Uso: node test/browser/exercises.mjs [lição | jogos]
// IDIOMA=en testa os exercícios em inglês.
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

const only = process.argv[2], english = process.env.IDIOMA === 'en', locale = english ? 'en-US' : 'pt-BR'
const won = english ? 'You used the same solution as the reference' : 'Você usou a mesma solução da referência'
const server = await createServer({ server: { port: 5199 }, logLevel: 'error' })
await server.listen()
const url = server.resolvedUrls.local[0]
const browser = await chromium.launch({ channel: 'chrome' })
const errors = []
let bad = 0, n = 0
const fail = (id, msg) => { bad++; console.log(`✗ ${id}  ${msg}`) }
const named = { Esc: 'Escape', CR: 'Enter', Space: 'Space', BS: 'Backspace', Tab: 'Tab' }

/** Cada parte roda no seu próprio contexto, então podem correr juntas. */
async function part(work) {
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, locale })).newPage()
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => m.type() === 'error' && errors.push(m.text() + ' ' + m.location().url))
  const press = t => {
    const m = /^<(.+)>$/.exec(t)
    if (!m) return t.charCodeAt(0) > 126 ? page.keyboard.insertText(t) : page.keyboard.press(t === ' ' ? 'Space' : t)
    return page.keyboard.press(m[1].startsWith('C-') ? 'Control+' + m[1].slice(2) : named[m[1]])
  }
  const type = async sol => { for (const t of await page.evaluate(s => curso.tokens(s), sol)) { await press(t); await breathe() } }
  // Ninguém digita duas teclas no mesmo milissegundo: deixa os timers da página rodarem.
  const breathe = () => page.evaluate(() => new Promise(r => setTimeout(r)))
  const settle = () => page.evaluate(() => new Promise(r => setTimeout(r, 30)))
  const state = () => page.evaluate(() => curso.state())
  /** Espera o exercício fechar. Com a máquina ocupada pode levar mais de um quadro. */
  const over = () => page.waitForFunction(() => curso.state().over, null, { timeout: 2000 }).catch(() => {})
  await page.goto(url + '?teste#/licao/1-1')
  await page.waitForFunction(() => window.curso)
  await work({ page, type, settle, state, over })
  await page.context().close()
}

const day = d => part(async ({ page, type, settle, state, over }) => {
  const list = await page.evaluate(d => curso.lessons.filter(l => l.day === d).map(l => ({ id: l.id, ex: l.exercises.map(e => ({ id: e.id, sol: e.sol, target: e.target })) })), d)
  for (const l of list) {
    if (only && !l.id.startsWith(only)) continue
    await page.evaluate(id => curso.go('/licao/' + id), l.id)
    await settle()
    for (let i = 0; i < l.ex.length; i++) {
      const e = l.ex[i]
      n++
      await page.evaluate(i => curso.start(i), i)
      await settle()
      if ((await state()).over) { fail(e.id, 'já começa pronto'); continue }
      await type(e.sol)
      await over()
      const s = await state()
      if (!s.over) fail(e.id, `não fechou com ${e.sol}\n    texto: ${JSON.stringify(s.text.slice(0, 300))}\n    alvo:  ${JSON.stringify(e.target?.slice(0, 300))}\n    ${(await page.locator('#tasks li').allTextContents()).join(' | ')} [${await page.locator('#tasks li.ok').count()} ok] ${await page.locator('#echo').innerText()} ${await page.locator('.count').innerText()}`)
      // insertText não gera keydown, então acentos contam a menos aqui.
      // Acentos entram por insertText, sem tecla, então só as soluções sem eles são comparadas.
      else if (/^[\x20-\x7e]*$/.test(e.sol) && e.id !== '1-2-4' && !await page.locator('text=' + won).waitFor({ timeout: 2000 }).then(() => true, () => false)) fail(e.id, 'as teclas registradas não são as digitadas: ' + await page.locator('.mine').innerText({ timeout: 500 }).catch(() => ''))
      else if (s.keys > (await page.evaluate(s => curso.tokens(s).length, e.sol))) fail(e.id, `contou ${s.keys} teclas`)
    }
  }
})

/** Dez rodadas de um jogo, ou do desafio do dia. */
const sprint = (id, path = '/pratica/' + id) => part(async ({ page, type, settle, state }) => {
  await page.evaluate(p => curso.go(p), path)
  await settle()
  for (let r = 0; r < 10; r++) {
    n++
    const s = await state()
    await type(s.sol)
    const ok = await page.waitForFunction(r => (r === 9 ? curso.state().over : curso.state().at > r), r, { timeout: 2000 }).then(() => page.waitForTimeout(150)).then(() => true, () => false)
    if (!ok) return fail(`${id} rodada ${r}`, `${s.sol}\n${s.text}\n→ ${(await state()).text}`)
  }
})

const golf = () => part(async ({ page, type, settle, state, over }) => {
  await page.evaluate(() => curso.go('/pratica/golfe'))
  await settle()
  const holes = await page.evaluate(() => curso.golf.map(e => ({ id: e.id, sol: e.sol, target: e.target })))
  for (const [i, e] of holes.entries()) {
    n++
    await page.evaluate(i => curso.start(i), i)
    await settle()
    await type(e.sol)
    await over()
    const s = await state()
    if (!s.over) fail(e.id, `não fechou com ${e.sol}\n    ${JSON.stringify(s.text)}\n    ${JSON.stringify(e.target)}`)
  }
})

const games = ['salto', 'mira', 'troca', 'dentro', 'verbos', 'ordem', 'coluna', 'contas', 'busca', 'projeto']
await Promise.all([
  ...[1, 2, 3, 4, 5, 6, 7].filter(d => !only || only.startsWith(String(d))).map(day),
  ...(!only || only === 'jogos' ? [...games.map(g => sprint(g)), sprint('dia'), golf()] : []),
])

for (const e of new Set(errors)) fail('erro na página', e)
console.log(bad ? `${bad} falhas em ${n}` : `✓ ${n} exercícios e rodadas fecham com a solução de referência`)
await browser.close()
await server.close()
process.exit(bad ? 1 : 0)
