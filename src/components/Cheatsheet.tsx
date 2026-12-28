import { useState } from 'react'
import text from '../content/cheatsheet.md?raw'
import { slug, spans } from '../core/prose'
import { Site } from './Site'
import { Text } from './Text'

const plain = (s: string) => spans(s).map(([t]) => t).join('')
const flat = (s: string) => plain(s).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

const sections = text.split(/^## /m).slice(1).map(part => {
  const [title, ...rest] = part.split('\n')
  return { title, rows: rest.filter(r => r.startsWith('| ')).map(r => r.slice(2).split(/ \| /)).map(([key, ...d]) => ({ key, about: d.join(' | ') })) }
})

/** Todos os comandos em uma página, com filtro. O texto é o mesmo que o Neovim e o editor livre mostram. */
export function Cheatsheet() {
  const [query, setQuery] = useState('')
  const q = flat(query.trim())
  const found = sections
    .map(s => ({ ...s, rows: flat(s.title).includes(q) ? s.rows : s.rows.filter(r => flat(r.key).includes(q) || flat(r.about).includes(q)) }))
    .filter(s => s.rows.length)
  return (
    <Site title="Cheatsheet">
      <main className="cheat">
        <h1>Cheatsheet de Vim</h1>
        <p>Os comandos do curso em uma página. Dá para imprimir.</p>
        <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Filtrar: apagar, linha, Cmd-D…" aria-label="Filtrar comandos" />
        <div className="sheets">
          {found.map(s => (
            <section key={s.title} aria-labelledby={slug(s.title)}>
              <h2 id={slug(s.title)}><Text>{s.title}</Text></h2>
              <dl>{s.rows.map(r => <div key={r.key}><dt><kbd>{plain(r.key)}</kbd></dt><dd><Text>{r.about}</Text></dd></div>)}</dl>
            </section>
          ))}
        </div>
        {!found.length && <p role="status">Nenhum comando com “{query}”.</p>}
      </main>
    </Site>
  )
}
