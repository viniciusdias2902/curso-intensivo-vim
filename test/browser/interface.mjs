// Comportamento do site fora dos exercícios, e capturas em test/shots.
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { mkdirSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import assert from 'node:assert/strict'

mkdirSync('test/shots', { recursive: true })
const server = await createServer({ server: { port: 5198 }, logLevel: 'error' })
await server.listen()
const url = server.resolvedUrls.local[0] + '?teste'
const browser = await chromium.launch({ channel: 'chrome' })
let bad = 0
// Todas as cenas de uma vez travam uma máquina de poucos núcleos até o carregamento estourar o tempo.
let free = Math.max(2, Math.min(8, availableParallelism()))
const queue = []
const enter = () => free > 0 ? void free-- : new Promise(r => queue.push(r))
const leave = () => { const next = queue.shift(); next ? next() : free++ }
function fail(name, e) {
  bad++
  console.log('✗', name, e.message)
  // No GitHub, a falha aparece na página da execução, sem abrir o log.
  if (process.env.GITHUB_ACTIONS) console.log(`::error title=${name}::${e.message.replace(/%/g, '%25').replace(/\n/g, '%0A').slice(0, 2000)}`)
}
/** Tenta até dar certo: o que depende do navegador pode levar mais de um quadro. */
async function soon(check, ms = 5000) {
  for (const end = Date.now() + ms; ;) {
    try { return await check() } catch (e) { if (Date.now() > end) throw e }
    await new Promise(r => setTimeout(r, 50))
  }
}
async function scene(name, fn, { viewport = { width: 1440, height: 900 }, saved } = {}) {
  await enter()
  const ctx = await browser.newContext({ viewport })
  if (saved) await ctx.addInitScript(s => localStorage.getItem('vim-em-sete-dias') ?? localStorage.setItem('vim-em-sete-dias', s), JSON.stringify(saved))
  const page = await ctx.newPage()
  // LENTO=6 deixa o navegador seis vezes mais lento, para achar testes que dependem de sorte.
  if (process.env.LENTO) await (await ctx.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: +process.env.LENTO })
  page.on('pageerror', e => { fail(name, e) })
  const h = {
    page,
    open: async to => { await page.goto(url + '#' + to); await page.waitForFunction(() => window.curso); await h.wait() },
    wait: () => page.evaluate(() => document.fonts.ready.then(() => new Promise(r => setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(r)), 80)))),
    keys: async (...ks) => { for (const k of ks) { await page.keyboard.press(k); await page.evaluate(() => new Promise(r => setTimeout(r))) } await h.wait() },
    press: async t => { const m = /^<(.+)>$/.exec(t); await h.keys(!m ? (t === ' ' ? 'Space' : t) : m[1].startsWith('C-') ? 'Control+' + m[1].slice(2) : { Esc: 'Escape', CR: 'Enter', Space: 'Space' }[m[1]]) },
    type: async t => { for (const c of t) await h.keys(c) },
    st: () => page.evaluate(() => curso.state()),
    shot: (file = name) => page.screenshot({ path: `test/shots/${file}.png` }),
  }
  try { await fn(h) } catch (e) { fail(name, e); await h.shot() }
  await ctx.close()
  leave()
}
const all = n => Object.fromEntries(['1-1-1', '1-1-2', '1-1-3', '1-1-4', '1-1-5', '1-1-6', '1-2-1', '1-2-2', '1-2-3', '1-2-4', '1-3-1', '1-3-2', '1-3-3', '1-3-4', '1-3-5', '2-1-1', '2-1-2', '2-1-3', '2-1-4', '2-1-5'].slice(0, n).map(k => [k, 9]))

await Promise.all([
  scene('inicio', async h => {
    await h.open('/'); await h.shot()
    await h.keys('Enter')
    assert.equal((await h.st()).path, '/licao/1-1', 'Enter abre a lição sob o cursor')
  }),
  scene('entrada', async h => {
    const { page } = h, at = () => page.evaluate(() => location.hash)
    await page.goto(url); await page.locator('.welcome').waitFor()
    assert.equal(await at(), '#/inicio', 'o endereço puro abre a página de entrada')
    await h.wait(); await h.shot()
    for (const site of ['zed.dev', 'code.visualstudio.com', 'jetbrains.com']) assert.equal(await page.locator(`.questions a[href*="${site}"]`).count(), 1)
    const cards = await page.locator('.way').evaluateAll(l => l.map(e => e.getBoundingClientRect()).map(b => [b.left, b.right]))
    assert.ok(cards[1][0] - cards[0][1] >= 16 && cards[2][0] - cards[1][1] >= 16, 'há espaço entre os quadros')
    const secret = page.locator('.secret a'); assert.equal(await secret.isVisible(), false)
    await page.locator('.secret summary').click(); assert.equal(await secret.isVisible(), true)
    await page.locator('.questions').evaluate(e => e.scrollIntoView()); await h.shot('perguntas')
    await page.locator('.nvim .go').click(); await page.locator('.manual').waitFor()
    assert.equal(await at(), '#/neovim')
    await page.goBack(); await page.locator('.welcome').waitFor()
    await page.locator('.way h3').first().click({ force: true }); await h.page.locator('#reader').waitFor(); await h.wait()
    assert.equal(await at(), '#/', 'o clique vale na janela inteira')
    assert.equal(await page.locator('.welcome').count(), 0)
    await h.keys('G', 'Enter'); await page.locator('.welcome').waitFor()
    await h.keys('Enter'); await h.wait()
    assert.equal(await at(), '#/', 'Enter começa o curso')
    await page.evaluate(() => { location.hash = '/inicio' }); await page.locator('.practice .go').click(); await h.wait()
    assert.equal((await h.st()).name, 'prática')
    await page.goto(url + '#/nada'); await h.wait(); assert.equal(await at(), '#/', 'caminho errado vai ao índice')
  }),
  scene('entrada-sem-mouse', async h => {
    // Mesmo com o mouse já desligado no curso, aqui ele aponta, clica e rola.
    await h.open('/licao/1-3'); assert.equal(await h.page.locator('body.nomouse').count(), 1)
    await h.page.goto(url + '#/inicio'); await h.page.locator('.welcome').waitFor()
    assert.equal(await h.page.locator('body.nomouse').count(), 0)
    await h.page.mouse.move(200, 300); await h.page.mouse.wheel(0, 300)
    await h.page.waitForFunction(() => scrollY > 50)
    for (const width of [320, 390, 800, 1101, 1440]) {
      await h.page.setViewportSize({ width, height: 844 })
      assert.ok(await h.page.evaluate(() => [document.documentElement, ...document.querySelectorAll('.way')].every(e => e.scrollWidth <= e.clientWidth)), 'sem rolagem lateral em ' + width)
    }
    await h.page.setViewportSize({ width: 390, height: 844 })
    assert.equal(await h.page.locator('.resources em').count(), 2); assert.equal(await h.page.locator('.resources a').count(), 1)
    await h.page.evaluate(() => scrollTo(0, 0)); await h.shot()
    await h.page.locator('.go').first().click(); await h.wait()
    assert.match(await h.page.locator('#reader').innerText(), /1\.3/)
  }, { viewport: { width: 390, height: 844 }, saved: { done: all(10) } }),
  scene('neovim', async h => {
    // O manual é um site comum: rola com o teclado e o mouse, seleciona, copia e tem links por seção.
    const { page } = h, ctrl = process.platform === 'darwin' ? 'Meta+' : 'Control+'
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.goto(url + '#/neovim'); await page.locator('.manual').waitFor(); await h.shot()
    const clip = () => page.evaluate(() => navigator.clipboard.readText())
    const code = page.locator('.code', { hasText: 'git clone' }).first()
    await code.locator('button').click()
    await soon(async () => assert.match(await clip(), /^git clone --depth 1 \\\n  https.*\n  ~\/\.config\/curso-vim$/))
    const p = page.locator('.article p').first(); await p.click({ clickCount: 3 }); await page.keyboard.press(ctrl + 'c')
    await soon(async () => assert.match(await clip(), /^Há três formas de usar/))
    await page.locator('aside a', { hasText: 'Baixar' }).click()
    await page.waitForFunction(() => { const y = document.getElementById('2-baixar-o-curso').getBoundingClientRect().top; return y > 0 && y < 120 })
    const y = await page.evaluate(() => scrollY); await page.keyboard.press('PageUp'); await page.waitForFunction(y => scrollY < y, y)
    await page.reload(); await page.waitForFunction(() => scrollY > 200)
    assert.equal(await page.locator('.cm-editor').count(), 0)
  }, { saved: { done: all(20) } }),
  scene('cheatsheet', async h => {
    const { page } = h, rows = () => page.locator('.sheets dl > div').count()
    await page.goto(url + '#/cola'); await page.locator('.cheat').waitFor()
    assert.equal(await page.evaluate(() => location.hash), '#/cheatsheet', 'o endereço antigo ainda vale')
    await h.shot(); const total = await rows(); assert.ok(total > 80)
    await page.emulateMedia({ media: 'print' }); await h.shot('cheatsheet-impresso'); await page.emulateMedia({ media: null })
    await page.locator('input').fill('paragrafo'); assert.equal(await rows(), 1, 'filtra sem depender de acento')
    await page.locator('input').fill('zzz'); assert.match(await page.locator('[role=status]').innerText(), /Nenhum/)
    await page.locator('input').fill(''); assert.equal(await rows(), total)
    for (const path of ['cheatsheet', 'neovim', 'inicio']) for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 800 }); await page.goto(url + '#/' + path); await h.wait()
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${path} em ${width} não rola para o lado`)
      if (width === 390) await h.shot(path + '-390')
    }
    await h.open('/licao/1-3'); await h.keys('Control+w', 'l'); await h.type('x')
    const [tab] = await Promise.all([page.context().waitForEvent('page'), h.keys('Space', '?')])
    await tab.waitForURL(/#\/cheatsheet$/); await tab.close()
    assert.equal((await h.st()).keys, 1, 'o exercício continua na outra aba')
    await h.keys('Space', 'i'); await h.keys('Space', '?'); await page.locator('.cheat').waitFor()
  }, { saved: { done: all(10) } }),
  scene('duas-abas', async h => {
    const solve = async page => { for (const k of ['A', ';', 'Escape', 'j', 'A', ';', 'Escape']) await page.keyboard.press(k); await page.waitForFunction(() => curso.state().over) }
    await h.open('/licao/1-3')
    const other = await h.page.context().newPage()
    await other.goto(url + '#/licao/1-3'); await other.waitForFunction(() => window.curso)
    await other.evaluate(() => curso.start(0)); await solve(other)
    const done = async () => Object.keys(await h.page.evaluate(() => JSON.parse(localStorage.getItem('vim-em-sete-dias')).done))
    assert.ok((await done()).includes('1-3-1')); await h.wait()
    await h.page.bringToFront(); await h.page.evaluate(() => curso.go('/licao/1-1')); await h.wait(); await h.page.evaluate(() => curso.start(1)); await h.wait()
    for (const t of await h.page.evaluate(() => curso.tokens(curso.state().sol))) await h.press(t)
    await h.page.waitForFunction(() => curso.state().over)
    assert.deepEqual((await done()).sort(), ['1-1-2', '1-3-1'], 'uma aba não apaga o progresso da outra')
  }),
  scene('inicio-progresso', async h => { await h.open('/'); await h.shot() }, { saved: { done: all(20), best: { salto: 31000 } } }),
  scene('licao-mouse', async h => {
    await h.open('/licao/1-1')
    await h.page.mouse.click(1000, 400)
    assert.equal((await h.st()).active, 'edit', 'nas primeiras lições o clique foca')
    await h.type('iOi'); await h.shot()
  }),
  scene('licao-sem-mouse', async h => {
    await h.open('/licao/1-3')
    await h.page.mouse.click(1000, 400); await h.wait()
    assert.equal((await h.st()).active, 'reader', 'depois, não')
    await h.keys('Control+w', 'l')
    assert.equal((await h.st()).active, 'edit')
    await h.type('A;'); await h.keys('Escape', 'j'); await h.type('A;'); await h.keys('Escape')
    assert.equal((await h.st()).over, true)
    await h.shot()
    await h.keys('Enter')
    assert.equal((await h.st()).at, 1, 'Enter passa ao próximo')
  }, { saved: { done: all(10) } }),
  scene('solucoes', async h => {
    // 1.3, exercício 1: a referência é A;<Esc>jA;<Esc>. O $ e o a fazem o papel do A.
    await h.open('/licao/1-3'); await h.keys('Control+w', 'l')
    await h.keys('Space', 'd')
    await h.type('$a;'); await h.keys('Escape', 'j'); await h.type('A;'); await h.keys('Escape')
    assert.equal((await h.st()).over, true)
    const text = async s => (await h.page.locator(s).allInnerTexts()).join('|').replace(/\s+/g, '')
    assert.equal(await text('.solutions .mine .only'), '$|a;Esc', 'aponta o que a referência não tem')
    assert.equal(await text('.solutions .ref .only'), 'A;Esc')
    assert.match(await text('.notes'), /Nolugarde.*areferênciausa.*\(1teclaamenos\)/)
    assert.match(await h.page.locator('.count').innerText(), /^8 teclas/, 'pedir a dica não conta')
    await h.shot()
  }, { saved: { done: all(10) } }),
  scene('mouse-desliga', async h => {
    await h.open('/licao/1-2'); await h.page.evaluate(() => curso.start(3))
    await h.keys('Control+w', 'h', 'Control+w', 'l', 'x', 'x', 'x')
    assert.match(await h.page.locator('#msg').innerText(), /Mouse desligado/)
    await h.keys('Control+w', 'h'); await h.type(':set mouse=a'); await h.keys('Enter')
    assert.equal(await h.page.locator('body.nomouse').count(), 0, ':set mouse=a religa')
    await h.type(':set nornu'); await h.keys('Enter')
    assert.match(await h.page.locator('#reader .cm-gutterElement').nth(3).innerText(), /3/)
  }, { saved: { done: all(9) } }),
  scene('leitor', async h => {
    await h.open('/licao/4-1')
    assert.match(await h.page.locator('#reader .cm-line').nth(2).innerText(), /.{55}/, 'o texto usa a largura da janela')
    await h.type('ix'); assert.match(await h.page.locator('#reader').innerText(), /^[^]*Dentro e em volta/)
    await h.type('/aspas'); await h.keys('Enter'); await h.shot()
    await h.keys('G', 'Enter')
    assert.equal((await h.st()).path, '/')
  }),
  scene('alvo', async h => { await h.open('/licao/2-3'); await h.page.evaluate(() => curso.start(4)); await h.wait(); await h.keys('4', 'k'); await h.shot() }),
  scene('explorador', async h => { await h.open('/licao/6-2'); await h.page.evaluate(() => curso.start(2)); await h.keys('Space', 'e'); await h.keys('r'); await h.shot(); await h.keys('Escape'); assert.equal((await h.st()).active, 'tree') }),
  scene('grande', async h => { await h.open('/licao/6-3'); await h.page.evaluate(() => curso.start(4)); await h.keys('Space', 'e'); await h.type('ggl'); await h.keys('j', 'Tab', 'Tab'); await h.shot() }),
  scene('menu', async h => { await h.open('/licao/7-3'); await h.page.evaluate(() => curso.start(1)); await h.keys('Space'); await h.shot() }),
  scene('busca', async h => { await h.open('/licao/6-3'); await h.page.evaluate(() => curso.start(2)); await h.keys('Space', '/'); await h.type('total'); await h.keys('Control+j'); await h.shot() }),
  scene('bloco', async h => {
    await h.open('/licao/4-2'); await h.page.evaluate(() => curso.start(0)); await h.wait()
    const t = (await h.st()).text
    await h.type('di{'); assert.equal((await h.st()).text, 'function calcular() {\n}')
    await h.keys('u'); assert.equal((await h.st()).text, t, 'um u desfaz di{ inteiro')
  }),
  scene('desfazer', async h => {
    await h.open('/licao/1-3'); await h.page.evaluate(() => curso.start(0)); await h.wait()
    const t = (await h.st()).text
    await h.type('Aum'); await h.page.waitForTimeout(700); await h.type(' dois'); await h.keys('Escape'); await h.type('x')
    await h.keys('u', 'u'); assert.equal((await h.st()).text, t, 'u desfaz a inserção inteira, mesmo com pausa')
    await h.keys('Control+r'); assert.match((await h.st()).text, /um dois\n/)
  }),
  scene('comandos', async h => {
    await h.open('/livre')
    const run = async c => { await h.type(':' + c); await h.keys('Enter') }
    await run('5'); assert.match(await h.page.locator('#w-edit .pos').innerText(), /^5:/, ':5 vai para a linha 5')
    await run('%s/(const) (\\w+)/$1 _$2/'); assert.match((await h.st()).text, /const _carrinho/, '$1 vale no lado novo: ' + (await h.st()).text.slice(0, 200))
    await run('q'); assert.match(await h.page.locator('#msg').innerText(), /E37/)
    await run('e!'); assert.doesNotMatch((await h.st()).text, /_carrinho/)
    await run('e src/util.js'); await run('ls'); assert.match(await h.page.locator('#msg').innerText(), /1# src\/app.js +2% src\/util.js/)
    await run('b app'); await h.type('yy'); await run('reg'); assert.match(await h.page.locator('#cmd').innerText(), /import/)
    await h.type('gg'); assert.equal((await h.st()).active, 'edit')
  }),
  scene('tecla-morta', async h => {
    await h.open('/licao/2-1'); await h.page.evaluate(() => curso.start(2)); await h.wait()
    const cdp = await h.page.context().newCDPSession(h.page)
    await cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Dead', code: 'BracketLeft', windowsVirtualKeyCode: 229 })
    await cdp.send('Input.imeSetComposition', { text: '^', selectionStart: 1, selectionEnd: 1 })
    await h.wait()
    await cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: ' ', code: 'Space', windowsVirtualKeyCode: 229 })
    await cdp.send('Input.insertText', { text: '^' }); await h.wait()
    assert.equal(await h.page.locator('#which').count(), 0, 'o espaço que fecha o acento não abre o menu')
    assert.match(await h.page.locator('#w-edit .pos').innerText(), /^1:5$/, '^ composto: ' + await h.page.locator('#w-edit .pos').innerText() + (await h.st()).text)
    assert.match((await h.st()).text, /^    const total = preco \* quantidade;$/, 'e não suja o texto')
    await h.page.evaluate(() => curso.go('/licao/4-1')); await h.wait(); await h.page.evaluate(() => curso.start(1)); await h.wait()
    await h.type('ci')
    await cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Dead', code: 'Quote', windowsVirtualKeyCode: 229 })
    await cdp.send('Input.imeSetComposition', { text: '"', selectionStart: 1, selectionEnd: 1 })
    await h.wait()
    await h.keys('Space'); await h.type('P')
    await h.type('ronto'); await h.keys('Escape')
    assert.equal((await h.st()).text, 'avisar("Pronto");', 'ci" com aspas mortas e o espaço de costume')
    assert.match(await h.page.locator('.task').innerText(), /mesma solução da referência/, 'a tecla morta é registrada uma vez, como o caractere')
  }, { saved: { done: all(10) } }),
  scene('livre', async h => {
    await h.open('/livre'); await h.type('ggOoi'); await h.keys('Escape'); await h.type(':w'); await h.keys('Enter'); await h.shot()
    await h.page.reload(); await h.page.waitForFunction(() => window.curso); await h.wait()
    assert.match((await h.st()).text, /^oi\n/, 'o editor livre guarda o que foi salvo')
    await h.keys('Space', 'i'); assert.equal((await h.st()).path, '/')
  }, { saved: { done: all(10) } }),
  scene('por-dia', async h => {
    await h.open('/pratica/dias'); await h.shot()
    await h.keys('j', 'j', 'Enter'); assert.equal((await h.st()).path, '/pratica/dias/3')
    const { page } = h, count = () => page.locator('.count').innerText()
    assert.equal(await page.locator('#w-reader').isVisible(), false, 'sem o texto da lição')
    assert.equal((await h.st()).active, 'edit')
    assert.match(await count(), /^1 de \d+ · lição 3\.1 · 0 teclas/)
    await h.keys('Control+w', 'h'); assert.equal((await h.st()).active, 'edit', 'não há janela à esquerda')
    assert.equal(await page.locator('#dots .ok').count(), 0, 'as marcas são desta vez')
    for (const t of await page.evaluate(() => curso.tokens(curso.state().sol))) await h.press(t)
    await h.wait(); assert.equal(await page.locator('#dots .ok').count(), 1); await h.keys('Enter')
    assert.match(await count(), /^2 de /); await h.keys('Space', 'n'); assert.match(await count(), /^3 de /); await h.shot('por-dia-exercicio')
    await page.evaluate(() => { curso.start(document.querySelectorAll('#dots i').length - 1) }); await h.wait()
    await h.keys('Space', 'n'); await h.wait()
    assert.equal((await h.st()).path, '/pratica/dias'); assert.equal((await h.st()).active, 'reader')
    await h.keys('Enter'); assert.equal((await h.st()).path, '/pratica/dias/3', 'a lista volta no mesmo dia e com o foco')
    await h.keys('Space', 'p'); await h.wait(); await h.keys('Enter')
    assert.equal((await h.st()).path, '/pratica/dias', 'a prática lembra de onde se veio')
  }, { saved: { done: all(100) } }),
  scene('treino', async h => { await h.open('/pratica/salto'); await h.shot() }),
  scene('pratica', async h => {
    await h.open('/pratica'); await h.shot()
    await h.keys('Enter'); assert.equal((await h.st()).path, '/pratica/dia', 'o cursor começa no desafio do dia')
    await h.keys('Space', 'p'); assert.equal((await h.st()).path, '/pratica')
  }, { saved: { done: all(20), best: { salto: 31000 }, recent: { salto: [4100, 3100] } } }),
  scene('desafio', async h => {
    await h.open('/pratica/dia')
    for (let r = 0; r < 10; r++) {
      for (const t of await h.page.evaluate(() => curso.tokens(curso.state().sol))) await h.press(t)
      await h.page.waitForFunction(r => (r === 9 ? curso.state().over : curso.state().at > r), r)
      await h.page.waitForTimeout(150)
    }
    assert.match(await h.page.locator('#task').innerText(), /1 dia seguido/); await h.shot()
    const saved = await h.page.evaluate(() => JSON.parse(localStorage.getItem('vim-em-sete-dias')))
    assert.equal(Object.keys(saved.daily).length, 1, 'o tempo do dia fica guardado')
    await h.keys('Enter'); assert.equal((await h.st()).over, false, 'Enter joga de novo')
  }),
  scene('minuto', async h => {
    await h.page.clock.install()
    await h.page.goto(url + '#/pratica/salto/minuto'); await h.page.clock.runFor(500)
    await h.page.waitForFunction(() => window.curso)
    for (const t of await h.page.evaluate(() => curso.tokens(curso.state().sol))) { await h.page.keyboard.press(t); await h.page.clock.runFor(20) }
    await h.page.clock.runFor(400)
    assert.equal((await h.st()).at, 1, 'uma rodada feita')
    await h.page.clock.runFor(61000)
    assert.equal((await h.st()).over, true, 'o tempo acaba')
    assert.match(await h.page.locator('#task h1').innerText(), /^1 rodada$/)
  }),
  scene('golfe', async h => { await h.open('/pratica/golfe'); await h.shot() }),
  scene('mare', async h => {
    await h.open('/pratica/mare')
    await h.page.evaluate(() => { curso.pace.first = 1e6 })
    await h.page.evaluate(() => curso.go('/pratica')); await h.wait(); await h.page.evaluate(() => curso.go('/pratica/mare')); await h.wait()
    await h.type('gg/lixo'); await h.keys('Enter'); await h.type('x')
    assert.match(await h.page.locator('.count').innerText(), /^0 apagadas/, 'estragar o lixo não conta')
    await h.type('dd'); assert.match(await h.page.locator('.count').innerText(), /^1 apagada/)
    await h.type('gg'); if (/lixo/.test((await h.st()).text.split('\n')[0])) await h.type('j')
    const n = (await h.st()).text.split('\n').length
    await h.type('dd'); assert.equal((await h.st()).text.split('\n').length, n + 1, 'linha boa volta com mais lixo'); await h.shot()
    await h.page.evaluate(() => { curso.pace.first = 30; curso.pace.floor = 30 })
    await h.page.evaluate(() => curso.go('/pratica')); await h.wait(); await h.page.evaluate(() => curso.go('/pratica/mare')); await h.wait()
    await h.type('j'); await h.page.waitForFunction(() => curso.state().over, null, { timeout: 5000 })
    await h.keys('r'); assert.equal((await h.st()).over, false)
  }),
  scene('par-a-frente', async h => {
    await h.open('/licao/4-1'); await h.page.evaluate(() => curso.start(3)); await h.wait(); await h.type('0ci(z'); await h.keys('Escape')
    assert.equal((await h.st()).text, 'const total = calcular(z);', 'ci( acha o par à frente, como diz a lição')
  }),
  scene('quebra', async h => {
    await h.open('/'); await h.page.evaluate(() => curso.go('/pratica/mare')); await h.wait(); await h.wait()
    const heights = await h.page.evaluate(() => [...document.querySelector('.cm-content').querySelectorAll('.cm-line')].slice(1).map(l => l.offsetHeight))
    assert.ok(Math.max(...heights) < 1.6 * Math.min(...heights), 'o texto é refeito quando a janela encolhe ao trocar de página')
  }, { viewport: { width: 1280, height: 800 } }),
  ...[[360, 740], [390, 450], [600, 900], [768, 1024], [844, 390], [1024, 768], [1239, 700], [1240, 700], [1440, 900], [2560, 1300]].map(([width, height]) =>
    scene(`tela-${width}x${height}`, async h => {
      for (const path of ['/', '/pratica', '/licao/3-1', '/licao/6-3', '/pratica/salto', '/pratica/dias/6']) {
        await h.open(path); await h.page.reload(); await h.page.waitForFunction(() => window.curso); await h.wait()
        const split = path !== '/' && path !== '/pratica'
        if (path.startsWith('/licao')) { await h.page.evaluate(() => curso.start(0)); await h.wait() }
        const bad = await h.page.evaluate(split => {
          const out = [], seen = e => e && getComputedStyle(e).display !== 'none' && e.offsetWidth > 0
          const box = s => document.querySelector(s).getBoundingClientRect()
          for (const s of ['html', '.wins']) {
            const e = document.querySelector(s)
            if (e.scrollTop || e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1) out.push(s + ' rola')
          }
          const tab = [...document.querySelectorAll('.tabline > *')].filter(seen).map(e => e.getBoundingClientRect())
          if (tab.some((b, i) => i && b.left < tab[i - 1].right - 1)) out.push('topo sobreposto')
          if (split && box('#edit').height < 60) out.push('editor baixo demais: ' + box('#edit').height)
          if (!split && box('#reader').height < innerHeight * .6) out.push('índice espremido')
          for (const c of document.querySelectorAll('.cap')) {
            const s = c.querySelector('span')
            if (seen(s) && s.getBoundingClientRect().right > c.getBoundingClientRect().right) out.push('legenda cortada: ' + s.textContent)
          }
          if (!!seen(document.querySelector('#board')) !== (!split && innerWidth >= 1240 && innerHeight > 520)) out.push('teclado')
          const cur = document.querySelector((split ? '#edit' : '#reader') + ' .cm-fat-cursor')?.getBoundingClientRect()
          if (!cur || cur.top < 0 || cur.bottom > innerHeight) out.push('cursor fora da tela')
          return out
        }, split)
        assert.deepEqual(bad, [], path)
      }
    }, { viewport: { width, height } })),
  scene('modos', async h => { await h.open('/licao/1-1'); await h.shot() }, { saved: { done: all(10) } }),
  scene('estreito', async h => { await h.open('/licao/1-1'); await h.shot() }, { viewport: { width: 390, height: 844 } }),
  scene('medio', async h => { await h.open('/licao/3-1'); await h.shot() }, { viewport: { width: 1100, height: 720 } }),
])
await browser.close(); await server.close()
console.log(bad ? `${bad} falhas` : '✓ interface')
process.exit(bad ? 1 : 0)
