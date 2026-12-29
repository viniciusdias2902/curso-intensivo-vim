// Gera o que cada exemplo do cheatsheet faz, executado no Neovim: src/content/efeitos.json e, em inglês, src/content/en/efeitos.json.
// Uso: node scripts/efeitos.mjs [--conferir]   (--conferir só diz se o arquivo está em dia)
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'vite'

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const [{ groups, verbs, scopes, targets }, en] = await Promise.all(['/src/content/comandos.ts', '/src/content/en/comandos.ts'].map(f => server.ssrLoadModule(f)))
await server.close()

// As páginas ligam um idioma ao outro pelos grupos e teclas.
const keysOf = c => JSON.stringify([c.groups.map(g => [g.id, ...g.commands.map(c => c.key)]), ...[c.verbs, c.scopes, c.targets].map(l => l.map(k => k.key))])
if (keysOf({ groups, verbs, scopes, targets }) !== keysOf(en)) throw new Error('os dois idiomas têm comandos diferentes')

function record(OUT, { groups, scopes, targets }) {
  const jobs = {}
  for (const g of groups) for (const c of g.commands) if (c.text) jobs[`${g.id} ${c.key}`] = { text: c.text, run: c.run ?? c.key }
  for (const s of scopes) for (const t of targets) {
    jobs[`v${s.key}${t.key}`] = { text: t.text, run: `v${s.key}${t.key}`, select: true }
    jobs[`d${s.key}${t.key}`] = { text: t.text, run: `d${s.key}${t.key}` }
  }
  const dir = mkdtempSync(join(tmpdir(), 'efeitos-')), input = join(dir, 'in.json'), output = join(dir, 'out.json')
  writeFileSync(input, JSON.stringify(jobs))
  execFileSync('nvim', ['--clean', '-l', 'scripts/efeitos.lua', input, output], { stdio: 'pipe' })
  const done = JSON.parse(readFileSync(output, 'utf8'))
  rmSync(dir, { recursive: true })
  const text = '{\n' + Object.keys(jobs).map(id => `  ${JSON.stringify(id)}: ${JSON.stringify(Object.fromEntries(Object.entries(done[id]).sort(([a], [b]) => a < b ? -1 : 1)))}`).join(',\n') + '\n}\n'

  if (process.argv.includes('--conferir')) {
    if (readFileSync(OUT, 'utf8') !== text) { console.error(`${OUT} está desatualizado. Rode: npm run efeitos`); process.exit(1) }
    console.log(`✓ ${OUT} em dia`)
  } else { writeFileSync(OUT, text); console.log(`${OUT}: ${Object.keys(jobs).length} exemplos`) }
}
record('src/content/efeitos.json', { groups, scopes, targets })
record('src/content/en/efeitos.json', en)
