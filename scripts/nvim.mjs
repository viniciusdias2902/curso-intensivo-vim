// Gera nvim/dados.json, o conteúdo que o curso usa dentro do Neovim, a partir das lições do site.
// Uso: node scripts/nvim.mjs [--conferir]   (--conferir só diz se o arquivo está em dia)
import { readFile, writeFile } from 'node:fs/promises'
import { createServer } from 'vite'

const OUT = new URL('../nvim/dados.json', import.meta.url)
const WIDTH = 60
/** Rodadas prontas por jogo. Múltiplo de 4 porque um dos jogos alterna quatro tipos. */
const ROUNDS = 40

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const load = path => server.ssrLoadModule(path)
const [{ days, lessons, freeProject }, { big }, { games, golf, roundOf }, { parse }, { seeded }, edits, { default: cola }] = await Promise.all([
  load('/src/content/course/index.ts'), load('/src/content/course/big.ts'), load('/src/content/practice/index.ts'),
  load('/src/core/prose.ts'), load('/src/core/random.ts'), load('/src/content/nvim.ts'), load('/src/content/cheatsheet.md?raw'),
])
await server.close()

const bytes = s => Buffer.byteLength(s)

function edit(text, list = [], where) {
  for (const [from, to] of list) {
    if (!text.includes(from)) throw new Error(`${where}: o texto mudou e a versão do Neovim precisa ser revista: "${from}"`)
    text = text.replace(from, () => to)
  }
  return text
}

/** O texto já quebrado em linhas. Cada marca é [linha, início, fim, estilo], em bytes, a partir de zero. */
function page(src) {
  const doc = parse(src, WIDTH), lines = doc.text.split('\n'), marks = []
  let at = 0
  lines.forEach((line, row) => {
    const end = at + line.length
    for (const m of doc.marks) {
      const a = Math.max(m.from, at), b = Math.min(m.to, end)
      if (a < b) marks.push([row, bytes(line.slice(0, a - at)), bytes(line.slice(0, b - at)), m.cls])
    }
    at = end + 1
  })
  for (const l of doc.lines) marks.push([l.line - 1, 0, bytes(lines[l.line - 1]), l.cls])
  return { lines, marks, links: [...doc.links].map(([line, path]) => [line, path]) }
}

/** Os projetos se repetem em muitos exercícios: guarda o nome e só o que há a mais. */
function exercise({ files, tasks, ...e }) {
  const out = { ...e, ...edits.exerciseEdits[e.id] }
  if (files) {
    const base = files === big ? big : freeProject
    out.project = files === big ? 'grande' : 'loja'
    const extra = Object.entries(files).filter(([k, v]) => base[k] !== v)
    if (extra.length) out.extra = Object.fromEntries(extra)
  }
  if (tasks) out.tasks = tasks.map(t => t.label)
  return out
}

for (const id of [...Object.keys(edits.lessonEdits), ...Object.keys(edits.exerciseEdits).map(e => e.slice(0, 3))])
  if (!lessons.some(l => l.id === id)) throw new Error(`src/content/nvim.ts fala de ${id}, que não existe`)

const data = {
  days,
  lessons: lessons.map((l, i) => {
    const next = lessons[i + 1]
    const prose = edit(l.prose, edits.lessonEdits[l.id], l.id)
    return {
      id: l.id, day: l.day, title: l.title,
      page: page(`# ${l.title}\n\n${prose.trim()}\n\n${next ? `=> /licao/${next.id} Próxima lição: ${next.title}\n` : ''}=> / Voltar ao índice`),
      exercises: l.exercises.map(exercise),
    }
  }),
  golf: golf.map(exercise),
  games: games.map(g => {
    const rng = seeded('nvim-' + g.id), lesson = lessons.find(l => l.id === g.lesson)
    return {
      id: g.id, title: g.title, lesson: g.lesson,
      page: page(`# ${g.title}\n\n${g.about}\n\nO relógio começa na primeira tecla.\n\n=> /pratica/${g.id} Dez rodadas\n=> /pratica/${g.id}/minuto Sessenta segundos\n=> /licao/${lesson.id} Lição: ${lesson.title}\n=> /pratica Voltar à prática\n=> / Voltar ao índice`),
      rounds: Array.from({ length: ROUNDS }, (_, i) => exercise(roundOf(g, i, rng))),
    }
  }),
  cheat: page(edit(cola, edits.cheatEdits, 'cola')),
  projects: { loja: freeProject, grande: big },
}

const json = JSON.stringify(data, null, 1).replace(/\[\s+(\d+),\s+(\d+),\s+(\d+),\s+("[\w-]+")\s+\]/g, '[$1,$2,$3,$4]') + '\n'
if (process.argv.includes('--conferir')) {
  if (await readFile(OUT, 'utf8').catch(() => '') !== json) {
    console.error('nvim/dados.json está desatualizado. Rode: npm run nvim:dados')
    process.exit(1)
  }
  console.log('nvim/dados.json está em dia')
} else {
  await writeFile(OUT, json)
  console.log(`nvim/dados.json: ${data.lessons.length} lições, ${data.lessons.flatMap(l => l.exercises).length} exercícios, ${data.games.length} jogos, ${Math.round(json.length / 1024)} KB`)
}
