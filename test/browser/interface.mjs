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
async function scene(name, fn, { viewport = { width: 1440, height: 900 }, saved, locale = 'pt-BR' } = {}) {
  await enter()
  const ctx = await browser.newContext({ viewport, locale, colorScheme: name === 'tema' ? 'light' : 'dark' })
  if (saved) await ctx.addInitScript(s => localStorage.getItem('vim-em-sete-dias') ?? localStorage.setItem('vim-em-sete-dias', s), JSON.stringify(saved))
  const page = await ctx.newPage()
  // LENTO=6 deixa o navegador seis vezes mais lento, para achar testes que dependem de sorte.
  if (process.env.LENTO) await (await ctx.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: +process.env.LENTO })
  page.on('pageerror', e => { fail(name, e) })
  const h = {
    page,
    open: async to => { await page.goto(url + '#' + to); await page.waitForFunction(() => window.curso); await h.wait() },
    /** Uma página comum: não tem editor nem window.curso. */
    visit: async to => { await page.goto(url + '#' + to); await page.locator('.site main').waitFor(); await h.wait() },
    at: () => page.evaluate(() => location.hash.slice(1)),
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
  scene('entrada', async h => {
    const { page } = h, command = () => page.locator('.result .command').innerText(), about = () => page.locator('.result').innerText()
    await page.goto(url); await page.locator('.welcome').waitFor()
    assert.equal(await h.at(), '/inicio', 'o endereço puro abre a página de entrada')
    await h.wait(); await h.shot()
    assert.equal(await command(), 'ci"')
    await page.locator('.map .key', { hasText: 'apagar' }).click(); await page.locator('.map .key', { hasText: 'parênteses' }).click()
    assert.equal(await command(), 'di('); assert.match(await about(), /calcular\(preco, taxa\);[^]*calcular\(\);/, 'mostra o antes e o depois')
    await h.keys('y', 'a', 'w'); assert.equal(await command(), 'yaw', 'também dá para digitar o comando')
    await page.keyboard.press('Control+c'); assert.equal(await command(), 'yaw', 'atalhos do navegador passam')
    assert.ok(await page.locator('.browser img').evaluate(async i => { i.loading = 'eager'; await i.decode(); return i.naturalWidth > 1000 }))
    const key = page.locator('.keyboard .cap', { hasText: 'copia' }); await key.click()
    assert.match(await page.locator('.meaning').innerText(), /^y copia/, 'o teclado diz o que a tecla faz')
    await page.keyboard.press('ArrowRight'); assert.match(await page.locator('.meaning').innerText(), /^u desfaz/, 'as setas andam pelo teclado')
    await page.locator('.nvim a').click(); await page.locator('.manual').waitFor(); assert.equal(await h.at(), '/neovim')
    await page.goBack(); await page.locator('.welcome').waitFor()
    await page.locator('.practice a').click(); await page.locator('.practice-page').waitFor()
    await page.goBack(); await page.locator('.welcome').waitFor()
    await page.keyboard.press('Enter'); await page.locator('#reader').waitFor()
    assert.equal(await h.at(), '/licao/1-1', 'Enter começa o curso'); assert.equal(await page.locator('.site').count(), 0)
    for (const [bad, good] of [['/nada', '/'], ['/licao/9-9', '/'], ['/pratica/nada', '/pratica']]) {
      await page.goto(url + '#' + bad); await page.locator('.site main').waitFor(); assert.equal(await h.at(), good, bad + ' volta para a lista')
    }
  }),
  scene('entrada-sem-mouse', async h => {
    // Mesmo com o mouse já desligado no curso, aqui ele aponta, clica e rola.
    await h.open('/licao/1-3'); assert.equal(await h.page.locator('body.nomouse').count(), 1)
    await h.visit('/inicio')
    assert.equal(await h.page.locator('body.nomouse').count(), 0)
    await h.page.mouse.move(200, 300); await h.page.mouse.wheel(0, 300)
    await h.page.waitForFunction(() => scrollY > 50)
    assert.equal(await h.page.locator('.resources em').count(), 2)
    await h.page.evaluate(() => scrollTo(0, 0)); await h.shot()
    await h.page.locator('.go').first().click(); await h.wait()
    assert.match(await h.page.locator('#reader').innerText(), /Entrar no lugar certo/, 'continua na lição seguinte')
  }, { viewport: { width: 390, height: 844 }, saved: { done: all(10) } }),
  scene('tema', async h => {
    const { page } = h, id = () => page.evaluate(() => document.documentElement.dataset.theme)
    const is = (want, why) => soon(async () => assert.equal(await id(), want, why))
    const paper = () => page.evaluate(() => getComputedStyle(document.querySelector('#edit .cm-editor')).backgroundColor)
    await h.visit('/inicio'); await is('modus-operandi', 'sem escolha, segue o sistema'); await h.shot('tema-claro')
    await page.emulateMedia({ colorScheme: 'dark' }); await is('modus-vivendi')
    await page.locator('.browser img[src*=modus-vivendi]').waitFor({ state: 'attached' })
    await page.locator('.theme').click(); await h.keys('j', 'j'); await is('monokai', 'passar por um tema já o mostra'); await h.shot('tema-menu')
    await h.keys('Escape'); await is('modus-vivendi', 'Esc desiste'); assert.equal(await page.locator('.themes').count(), 0)
    await page.locator('.theme').click(); await page.locator('[data-id=dracula]').click(); await is('dracula')
    await page.locator('.browser img[src*=dracula]').waitFor({ state: 'attached' })
    await page.reload(); await page.locator('.welcome').waitFor(); await is('dracula', 'a escolha fica guardada')
    await h.open('/licao/1-3'); await h.keys('Control+w', 'l'); await h.shot('tema-licao')
    assert.equal(await paper(), 'rgb(40, 42, 54)', 'o editor usa o fundo do Dracula')
    await h.keys('Space', 'c', 'j', 'Enter'); await is('gruvbox-dark', 'Espaço c escolhe no editor')
    assert.equal((await h.st()).keys, 0, 'e não conta como tecla')
    await h.type(':set background=light'); await h.keys('Enter'); await is('gruvbox-light', ':set background usa o par')
    await h.type(':colorscheme nord'); await h.keys('Enter'); await is('nord', ':colorscheme vale como no Vim')
    await h.keys('i', 'x'); assert.match((await h.st()).text, /x/, 'o foco volta para o editor')
    await h.keys('Escape', 'Space', 'c', 'g', 'Enter'); await is('modus-vivendi', 'seguir o sistema')
  }),
  scene('pdf', async h => {
    const { page } = h, go = page.locator('.download .go').first()
    await h.visit('/inicio'); await page.locator('nav a', { hasText: 'PDF' }).click(); assert.equal(await h.at(), '/pdf', 'o PDF está no menu')
    await h.visit('/'); await page.locator('.after a[href*=pdf]').click(); await page.locator('.download').waitFor()
    await h.visit('/inicio'); await page.locator('.paperback').scrollIntoViewIfNeeded(); await h.wait(); await h.shot('inicio-pdf'); await page.locator('.paperback .go').click(); assert.equal(await h.at(), '/pdf')
    assert.match(await go.textContent(), /Modus Vivendi/)
    const links = await page.locator('.download a[download]').evaluateAll(all => all.map(a => a.getAttribute('href')))
    assert.equal(new Set(links).size, 18); assert.equal(await go.getAttribute('href'), 'livro/curso-intensivo-de-vim-modus-vivendi.pdf')
    await page.evaluate(() => document.activeElement.blur())
    await h.keys('j', 'j'); assert.ok(await page.evaluate(() => document.activeElement.matches('.download li a')), 'j chega aos temas')
    await h.shot('pdf')
    await page.setViewportSize({ width: 320, height: 700 }); await h.wait()
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'cabe em 320px'); await h.shot('pdf-320'); assert.ok(await page.evaluate(() => document.querySelector('.download h1').getBoundingClientRect().left >= 12), 'tem margem')
  }),
  scene('idioma', async h => {
    const { page } = h, lang = () => page.evaluate(() => document.documentElement.lang), brand = () => page.locator('.brand-link').innerText()
    await h.visit('/inicio'); assert.equal(await lang(), 'en', 'segue o idioma do sistema'); assert.equal(await brand(), 'Vim Crash Course'); assert.equal(await page.title(), 'Vim Crash Course'); await h.shot('inicio-en')
    await page.locator('.browser img[src*="/en/"]').waitFor({ state: 'attached' })
    // Nada de português nas páginas nem nas lições.
    for (const path of ['/inicio', '/', '/pratica', '/pratica/dias', '/cheatsheet', '/cheatsheet/treino', '/neovim', '/perguntas', '/pdf']) {
      await h.visit(path); const text = await page.locator('.site').innerText()
      assert.doesNotMatch(text.replace(/Vinícius|Rosé/g, ''), /[ãõçáéíóú]|\b(não|uma|você|para|lição)\b/i, path)
    }
    await h.visit('/cheatsheet'); for (const word of ['delete', 'copy', 'line']) { await page.locator('input[type=search]').fill(word); assert.ok(await page.locator('.results li').count(), 'acha ' + word) }
    await h.open('/licao/1-1'); assert.match(await page.locator('#reader').innerText(), /An editor with modes/); assert.match(await page.locator('.task').innerText(), /Enter, write, leave/); await h.shot('licao-en')
    await h.keys('Control+w', 'l'); await h.type('iHello, '); await h.keys('Escape'); assert.match(await page.locator('.task').innerText(), /same solution as the reference/)
    await h.visit('/pdf'); assert.ok(await page.locator('.download a[download]').evaluateAll(all => all.every(a => a.getAttribute('href').startsWith('livro/vim-crash-course-'))), 'o PDF sai no idioma da página'); await h.open('/licao/1-1')
    // Trocar no editor e nas páginas. A escolha fica guardada e o progresso continua.
    await h.keys('Control+w', 'h', 'Space'); await page.keyboard.press('o'); await page.waitForFunction(() => document.documentElement.lang === 'pt-BR'); await page.locator('#reader').waitFor(); await h.wait()
    assert.match(await page.locator('#reader').innerText(), /Um editor com modos/); assert.equal(await h.at(), '/licao/1-1')
    await h.visit('/'); assert.match(await page.locator('header p').innerText(), /^1 de 100/); await page.reload(); assert.equal(await lang(), 'pt-BR')
    await page.locator('.lang').click(); await page.waitForFunction(() => document.documentElement.lang === 'en'); assert.match(await page.locator('header p').innerText(), /^1 of 100/)
    // Também só com o teclado: k no alto da página sobe para as abas e l chega ao botão.
    await page.locator('.course').waitFor(); await h.keys('g', 'g', 'k'); await h.keys('6', 'l'); await h.wait()
    assert.ok(await page.evaluate(() => document.activeElement.matches('.lang')), 'os motions chegam ao botão: ' + await page.evaluate(() => document.activeElement.outerHTML)); await page.keyboard.press('Enter'); await page.waitForFunction(() => document.documentElement.lang === 'pt-BR')
  }, { locale: 'en-US' }),
  scene('motions', async h => {
    const { page } = h, on = () => page.evaluate(() => document.activeElement.innerText?.replace(/\s+/g, ' ').trim() ?? ''), y = () => page.evaluate(() => scrollY)
    await h.visit('/'); await h.keys('g', 'g', 'j'); assert.match(await on(), /Começar/)
    await h.keys('j'); assert.match(await on(), /^1\.3/, 'j desce na mesma coluna'); await h.keys('2', 'h'); assert.match(await on(), /^1\.1/)
    await h.keys('l'); assert.match(await on(), /^1\.2/, 'l vai para o lado'); await h.keys('h'); assert.match(await on(), /^1\.1/)
    await h.keys('2', 'j'); assert.match(await on(), /^3\.1/, 'aceita contagem')
    await h.keys('G'); const end = await y(); assert.ok(end > 200); await h.keys('k'); assert.match(await on(), /Ver as teclas|Código no GitHub/, 'k parte do fim da tela')
    await h.keys('g', 'g', 'k'); assert.equal(await y(), 0); assert.equal(await on(), 'Curso', 'no alto, k sobe para as abas')
    await h.keys('l', 'Enter'); await page.locator('.practice-page').waitFor(); assert.equal(await h.at(), '/pratica')
    await h.keys('Control+o'); await page.locator('.course').waitFor()
    await h.keys('g', 't'); await page.locator('.practice-page').waitFor(); await h.keys('g', 'T'); await page.locator('.course').waitFor()
    // Todo item que o mouse alcança, o teclado também alcança.
    for (const path of ['/inicio', '/pratica', '/neovim']) {
      await h.visit(path); await h.keys('g', 'g')
      let same = 0, was = ''
      for (let i = 0; i < 400 && same < 3; i++) {
        await page.keyboard.press('j')
        const now = await page.evaluate(() => scrollY + (document.activeElement.innerText ?? '')); same = now === was ? same + 1 : 0; was = now
      }
      assert.match(await on(), /Ver as teclas|Código no GitHub/, `j chega ao fim de ${path}`)
    }
    await h.visit('/neovim'); await h.keys('}', '}'); assert.ok(await y() > 100, '} vai ao próximo título')
    await h.keys('/'); await h.type('apague'); await h.shot('motions-busca'); await h.keys('Enter')
    const found = () => page.evaluate(() => getSelection().toString().toLowerCase())
    await soon(async () => assert.equal(await found(), 'apague')); const first = await y()
    await h.keys('n', 'N'); assert.equal(await found(), 'apague')
    await h.keys('/'); await h.type('zzzz'); await h.keys('Enter'); await page.locator('.find', { hasText: 'E486' }).waitFor(); assert.ok(first > 0)
    await h.keys('g', 'g', '?'); assert.equal(await page.locator('.find').count(), 0, 'o aviso some'); await page.locator('.motions').waitFor(); await h.shot(); await h.keys('Escape'); assert.equal(await page.locator('.motions').count(), 0)
    await h.visit('/cheatsheet'); await h.keys('/'); await h.type('apagar'); await page.locator('.results').waitFor()
    for (const word of ['apagar', 'linha', 'Cmd-D', 'copiar']) { await page.locator('input[type=search]').fill(word); assert.ok(await page.locator('.results li').count(), `o cheatsheet acha ${word}`) }
    await h.keys('Escape'); const at = await y(); await h.keys('Control+d'); assert.ok(await y() > at, 'Esc sai do campo')
    await h.visit('/inicio'); await h.keys('d', 'j'); await h.keys('y', 'i', 'w'); assert.equal(await page.locator('.result .command').innerText(), 'yiw', 'o mapa ainda aceita comandos')
  }),
  scene('perguntas', async h => {
    const { page } = h
    await h.visit('/inicio'); await page.locator('nav a', { hasText: 'Perguntas' }).click(); await page.locator('.questions').waitFor(); await h.shot()
    for (const site of ['zed.dev', 'code.visualstudio.com', 'jetbrains.com']) assert.equal(await page.locator(`.questions a[href*="${site}"]`).count(), 1)
    const secret = page.locator('.secret a'); assert.equal(await secret.isVisible(), false)
    await page.locator('.secret summary').click(); assert.equal(await secret.isVisible(), true)
  }),
  scene('curso', async h => {
    const { page } = h
    await h.visit('/'); await h.shot()
    assert.equal(await page.locator('.lesson').count(), 21); assert.equal(await page.locator('.tally.done').count(), 3)
    assert.match(await page.locator('.lesson.next').innerText(), /2\.1/); assert.match(await page.locator('header p').innerText(), /^20 de 100/)
    await page.locator('.lesson').nth(5).click(); await h.wait(); assert.equal(await h.at(), '/licao/2-3')
    await h.keys('Space', 'i'); await page.locator('.course').waitFor()
    await page.keyboard.press('Enter'); await h.wait(); assert.equal(await h.at(), '/licao/2-1', 'Enter abre a próxima lição')
  }, { saved: { done: { ...Object.fromEntries(Array.from({ length: 6 }, (_, i) => ['1-1-' + (i + 1), 9])), ...Object.fromEntries(Array.from({ length: 4 }, (_, i) => ['1-2-' + (i + 1), 9])), ...Object.fromEntries(Array.from({ length: 5 }, (_, i) => ['1-3-' + (i + 1), 9])), '2-1-1': 9, '2-2-1': 9, '2-2-2': 9, '2-2-3': 9, '2-2-4': 9 } } }),
  ...['pt-BR', 'en-US'].map(locale => scene('larguras-' + locale, async h => {
    for (const path of ['/inicio', '/', '/pratica', '/pratica/dias', '/cheatsheet', '/cheatsheet/treino', '/neovim', '/perguntas', '/pdf']) for (const width of [320, 340, 360, 390, 412, 430, 480, 600, 768, 820, 821, 1024, 1181, 1440, 2200]) {
      await h.page.setViewportSize({ width, height: 800 }); await h.visit(path)
      assert.ok(await h.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${path} em ${width} não rola para o lado`)
      const cut = await h.page.evaluate(() => [...document.querySelectorAll('.key, .go, .site > nav > div')].filter(e => e.offsetWidth && e.scrollWidth > e.clientWidth + 1).map(e => e.innerText))
      assert.deepEqual(cut, [], `${path} em ${width} não corta texto`)
      assert.equal(await h.page.evaluate(() => new Set([...document.querySelectorAll('nav a:not(.brand-link)')].map(a => a.offsetTop)).size), 1, `as abas ficam em uma linha em ${width}`)
    }
  }, { locale })),
  scene('neovim', async h => {
    // O manual é um site comum: rola com o teclado e o mouse, seleciona, copia e tem links por seção.
    const { page } = h, ctrl = process.platform === 'darwin' ? 'Meta+' : 'Control+'
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
    // Cada pessoa vê só os passos do seu sistema, escolhido pelo que o navegador informa.
    await page.goto(url + '#/neovim'); await page.locator('.manual').waitFor()
    const os = name => page.locator('.systems button', { hasText: name }), article = () => page.locator('.article').innerText()
    assert.equal(await page.locator('.systems [aria-pressed=true]').innerText(), { darwin: 'macOS', win32: 'Windows', linux: 'Linux' }[process.platform])
    await os('Windows').click(); assert.match(await article(), /winget install/); assert.doesNotMatch(await article(), /brew |sudo |~\/\.config|:::/); await h.shot('neovim-windows')
    await page.reload(); await page.locator('.manual').waitFor(); assert.match(await article(), /winget install/, 'a escolha fica guardada')
    await os('Linux').click(); assert.match(await article(), /pacman/); assert.doesNotMatch(await article(), /winget|LOCALAPPDATA|:::/)
    // Pelo teclado, com os motions.
    await os('Linux').focus(); await h.keys('2', 'h', 'Enter'); assert.match(await article(), /brew install/); assert.doesNotMatch(await article(), /winget|sudo|:::/); await h.shot()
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
    const { page } = h, group = page.locator('#objetos')
    await page.goto(url + '#/cola'); await page.locator('.cheat').waitFor()
    assert.equal(await h.at(), '/cheatsheet', 'o endereço antigo ainda vale')
    await h.wait(); await h.shot(); assert.ok(await page.locator('.keys .key').count() > 80)
    await group.locator('.key', { hasText: 'dentro dos parênteses' }).click()
    assert.match(await group.locator('.card').innerText(), /antes\s+calcular\(preco, taxa\);\s+depois\s+calcular\(\);/, 'a ficha mostra o efeito')
    // Os títulos ficam na mesma margem e as teclas de uma fileira, na mesma altura.
    const lined = await page.evaluate(() => {
      const left = [...document.querySelectorAll('.with-aside .group h2')].map(e => Math.round(e.getBoundingClientRect().left))
      const rows = [...document.querySelectorAll('.keys')].every(k => [...k.children].every((c, i, l) => i % 2 === 0 || Math.abs(c.offsetTop - l[i - 1].offsetTop) < 2))
      return new Set(left).size === 1 && rows
    })
    assert.ok(lined, 'nada desalinhado')
    await page.emulateMedia({ media: 'print' }); await h.shot('cheatsheet-impresso')
    assert.ok(await page.locator('.paper').isVisible()); assert.ok(await page.locator('.cheat').isHidden())
    await page.emulateMedia({ media: null })
    await page.setViewportSize({ width: 390, height: 844 }); await page.locator('.jump').selectOption('buscar'); await h.wait(); await h.shot('cheatsheet-celular')
    assert.ok(await page.evaluate(() => { const y = document.getElementById('buscar').getBoundingClientRect().top; return y > 60 && y < 160 }), 'no celular, a lista leva até a parte escolhida')
    const tall = await page.evaluate(async () => {
      const out = []
      for (const b of document.querySelectorAll('.keys .key')) { b.click(); await new Promise(requestAnimationFrame); const c = b.parentElement.nextElementSibling; if (c.offsetHeight > innerHeight * .55) out.push(b.innerText + ' ' + c.offsetHeight) }
      return out
    })
    assert.deepEqual(tall, [], 'a ficha presa no topo deixa espaço para as teclas')
    await page.setViewportSize({ width: 1440, height: 900 })
    const results = page.locator('.results li'), input = page.locator('input')
    await input.fill('paragrafo'); assert.equal(await results.count(), 2, 'procura sem depender de acento')
    await input.fill('cmd-d'); assert.match(await results.first().innerText(), /cgn/)
    await input.fill('zzz'); assert.match(await page.locator('[role=status]').innerText(), /Nenhum/)
    await input.fill(''); assert.equal(await results.count(), 0)
    await page.locator('aside a', { hasText: 'Buscar' }).click()
    await page.waitForFunction(() => { const y = document.getElementById('buscar').getBoundingClientRect().top; return y > 0 && y < 130 })
    await h.open('/licao/1-3'); await h.keys('Control+w', 'l'); await h.type('x')
    const [tab] = await Promise.all([page.context().waitForEvent('page'), h.keys('Space', '?')])
    await tab.waitForURL(/#\/cheatsheet$/); await tab.close()
    assert.equal((await h.st()).keys, 1, 'o exercício continua na outra aba')
  }, { saved: { done: all(10) } }),
  scene('fichas', async h => {
    const { page } = h, card = () => page.locator('.pile .command').innerText(), count = () => page.locator('.beside > p').last().innerText()
    await h.visit('/cheatsheet/treino'); await page.locator('select').selectOption('inserir'); await h.shot()
    assert.equal(await count(), '0 de 8 lembradas'); assert.equal(await card(), 'i')
    assert.doesNotMatch(await page.locator('.pile').innerText(), /insert/, 'a resposta começa escondida')
    await page.locator('.pile .go').click(); assert.match(await page.locator('.pile').innerText(), /i de insert/); await h.shot('fichas-resposta')
    await page.keyboard.press('Enter'); assert.equal(await card(), 'a', 'Enter vale por Lembrei'); assert.equal(await count(), '1 de 8 lembradas')
    await page.keyboard.press('Enter'); await page.getByText('Não lembrei').click(); assert.equal(await card(), 'I')
    for (let i = 0; i < 6; i++) { await page.keyboard.press('Enter'); await page.keyboard.press('Enter') }
    assert.equal(await card(), 'a', 'a que não foi lembrada volta no fim')
    await page.keyboard.press('Enter'); await page.keyboard.press('Enter'); assert.match(await page.locator('.pile').innerText(), /lembrou de todas/)
    await page.reload(); await page.locator('.deck').waitFor(); await page.locator('select').selectOption('inserir'); assert.equal(await count(), '8 de 8 lembradas', 'fica guardado')
    await page.getByText('Recomeçar').click(); assert.equal(await count(), '0 de 8 lembradas')
  }),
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
    // Uma solução mais curta que a referência é reconhecida, e só aparece o que ela economiza.
    await h.keys('r'); await h.type('A;'); await h.keys('Escape', 'j', '.')
    assert.match(await h.page.locator('.task').innerText(), /mais curta que a referência, que usa 7/); assert.match(await text('.notes'), /^Nolugarde\.areferênciausaA;Esc\(2teclasamais\)$/); await h.shot('solucao-melhor')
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
    await h.page.locator('.course').waitFor(); assert.equal(await h.at(), '/')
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
    await h.keys('Space', 'i'); await h.page.locator('.course').waitFor()
  }, { saved: { done: all(10) } }),
  scene('por-dia', async h => {
    await h.visit('/pratica/dias'); await h.shot()
    await h.page.locator('.list a').nth(2).click(); await h.page.waitForFunction(() => window.curso); await h.wait(); assert.equal((await h.st()).path, '/pratica/dias/3')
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
    await page.locator('.drills').waitFor()
    await h.keys('Enter'); assert.equal((await h.st()).path, '/pratica/dias/3', 'a lista volta no mesmo dia e com o foco')
  }, { saved: { done: all(100) } }),
  scene('treino', async h => { await h.open('/pratica/salto'); await h.shot() }),
  scene('pratica', async h => {
    await h.visit('/pratica'); await h.shot()
    await h.keys('Enter'); await h.page.locator('#reader').waitFor(); assert.equal(await h.at(), '/pratica/dia', 'Enter abre o desafio do dia')
    await h.keys('Space', 'p'); await h.page.locator('.practice-page').waitFor()
    await h.page.locator('.games a', { hasText: '60 segundos' }).nth(1).click(); await h.page.locator('#reader').waitFor(); assert.equal(await h.at(), '/pratica/mira/minuto')
    await h.keys('Space', 'p'); await h.page.locator('.practice-page').waitFor()
    assert.match(await h.page.evaluate(() => document.activeElement.getAttribute('href')), /mira\/minuto$/, 'a prática lembra de onde se veio')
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
    await h.page.evaluate(() => curso.go('/licao/1-1')); await h.wait(); await h.page.evaluate(() => curso.go('/pratica/mare')); await h.wait()
    await h.type('gg/lixo'); await h.keys('Enter'); await h.type('x')
    assert.match(await h.page.locator('.count').innerText(), /^0 apagadas/, 'estragar o lixo não conta')
    await h.type('dd'); assert.match(await h.page.locator('.count').innerText(), /^1 apagada/)
    await h.type('gg'); if (/lixo/.test((await h.st()).text.split('\n')[0])) await h.type('j')
    const n = (await h.st()).text.split('\n').length
    await h.type('dd'); assert.equal((await h.st()).text.split('\n').length, n + 1, 'linha boa volta com mais lixo'); await h.shot()
    await h.page.evaluate(() => { curso.pace.first = 30; curso.pace.floor = 30 })
    await h.page.evaluate(() => curso.go('/licao/1-1')); await h.wait(); await h.page.evaluate(() => curso.go('/pratica/mare')); await h.wait()
    await h.type('j'); await h.page.waitForFunction(() => curso.state().over, null, { timeout: 5000 })
    await h.keys('r'); assert.equal((await h.st()).over, false)
  }),
  scene('par-a-frente', async h => {
    await h.open('/licao/4-1'); await h.page.evaluate(() => curso.start(3)); await h.wait(); await h.type('0ci(z'); await h.keys('Escape')
    assert.equal((await h.st()).text, 'const total = calcular(z);', 'ci( acha o par à frente, como diz a lição')
  }),
  scene('quebra', async h => {
    await h.open('/licao/1-1'); await h.page.evaluate(() => curso.go('/pratica/mare')); await h.wait(); await h.wait()
    const heights = await h.page.evaluate(() => [...document.querySelector('.cm-content').querySelectorAll('.cm-line')].slice(1).map(l => l.offsetHeight))
    assert.ok(Math.max(...heights) < 1.6 * Math.min(...heights), 'o texto é refeito quando a janela encolhe ao trocar de página')
  }, { viewport: { width: 1280, height: 800 } }),
  ...[[360, 740], [390, 450], [600, 900], [768, 1024], [844, 390], [1024, 768], [1239, 700], [1240, 700], [1440, 900], [2560, 1300]].map(([width, height]) =>
    scene(`tela-${width}x${height}`, async h => {
      for (const path of ['/licao/3-1', '/licao/6-3', '/pratica/salto', '/pratica/dias/6']) {
        await h.open(path); await h.page.reload(); await h.page.waitForFunction(() => window.curso); await h.wait()
        if (path.startsWith('/licao')) { await h.page.evaluate(() => curso.start(0)); await h.wait() }
        const bad = await h.page.evaluate(() => {
          const out = [], seen = e => e && getComputedStyle(e).display !== 'none' && e.offsetWidth > 0
          const box = s => document.querySelector(s).getBoundingClientRect()
          for (const s of ['html', '.wins']) {
            const e = document.querySelector(s)
            if (e.scrollTop || e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1) out.push(s + ' rola')
          }
          const tab = [...document.querySelectorAll('.tabline > *')].filter(seen).map(e => e.getBoundingClientRect())
          if (tab.some((b, i) => i && b.left < tab[i - 1].right - 1)) out.push('topo sobreposto')
          if (box('#edit').height < 60) out.push('editor baixo demais: ' + box('#edit').height)
          const cur = document.querySelector('#edit .cm-fat-cursor')?.getBoundingClientRect()
          if (!cur || cur.top < 0 || cur.bottom > innerHeight) out.push('cursor fora da tela')
          return out
        })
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
