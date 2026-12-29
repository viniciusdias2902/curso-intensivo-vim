import { Link } from '@tanstack/react-router'
import { useLayoutEffect, useRef, useState } from 'react'
import { groups, type Command, type Group } from '../content/comandos'
import text from '../content/cheatsheet.md?raw'
import { slug, spans } from '../core/prose'
import { Effect } from './Effect'
import { Icon } from './Icon'
import { Keyboard } from './Keyboard'
import { CommandMap } from './Map'
import { Site } from './Site'
import { Text } from './Text'

const plain = (s: string) => spans(s).map(([t]) => t).join('')
const flat = (s: string) => plain(s).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** A folha em texto, a mesma do Neovim e do editor livre. Aqui serve para imprimir e para o que não age no texto. */
const sheet = text.split(/^## /m).slice(1).map(part => {
  const [title, ...rest] = part.split('\n')
  return { title, rows: rest.filter(r => r.startsWith('| ')).map(r => r.slice(2).split(/ \| /)).map(([key, ...d]) => ({ key, about: d.join(' | ') })) }
})
const vscode = sheet.find(s => s.title.startsWith('Do VS Code'))!
const others = ['Arquivos', 'Explorador', 'Este site'].map(t => sheet.find(s => s.title === t)!)
const contents = [['monte', 'Monte um comando'], ['teclado', 'Onde fica cada tecla'], ...groups.map(g => [g.id, g.title]), ...[...others.slice(0, 2), vscode, others[2]].map(s => [slug(s.title), s.title])]

/** Um grupo: as teclas de um lado e, do outro, a ficha da que foi escolhida. */
function Commands({ group }: { group: Group }) {
  const [key, setKey] = useState(group.commands[0].key)
  const c = group.commands.find(c => c.key === key)!
  const box = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => { box.current!.lastElementChild!.scrollTop = 0 }, [key])
  return (
    <section id={group.id} className="group">
      <h2>{group.title}</h2>
      <p><Text>{group.idea}</Text></p>
      <div ref={box}>
        <div className="keys" role="group" aria-label={`Comandos: ${group.title}`}>
          {group.commands.map(c => (
            <button key={c.key} className="key" aria-pressed={c.key === key} onClick={() => setKey(c.key)} onFocus={() => setKey(c.key)}><kbd>{c.key}</kbd><span>{c.does}</span></button>
          ))}
        </div>
        <Card group={group.id} command={c} />
      </div>
    </section>
  )
}

export const Card = ({ group, command: c }: { group: string; command: Command }) => (
  <div className="card" aria-live="polite">
    <strong className="command">{c.key}</strong>
    <p>{c.does}</p>
    {c.why && <p className="note"><Text>{c.why}</Text></p>}
    <Effect id={`${group} ${c.key}`} command={c} />
  </div>
)

const Table = ({ title, rows, wide }: { title: string; rows: { key: string; about: string }[]; wide?: boolean }) => (
  <section id={slug(title)} className={wide ? 'table wide' : 'table'}>
    <h2>{title}</h2>
    <dl>{rows.map(r => <div key={r.key}><dt>{r.key.includes('`') ? <kbd>{plain(r.key)}</kbd> : r.key}</dt><dd><Text>{r.about}</Text></dd></div>)}</dl>
  </section>
)

const everything = [
  ...groups.flatMap(g => g.commands.map(c => ({ key: c.key, about: c.does, more: c.why ?? '', where: g.title }))),
  ...[...others, vscode].flatMap(s => s.rows.map(r => ({ key: r.key, about: r.about, more: '', where: s.title }))),
]

function Results({ query }: { query: string }) {
  // Os textos dizem "apaga" e "copia": quem procura "apagar" ou "copiar" também precisa achar.
  const q = flat(query).replace(/([a-z]{2}[aeio])r$/, '$1')
  const found = everything.filter(r => flat(r.key).includes(q) || flat(r.about).includes(q) || flat(r.where).includes(q))
  if (!found.length) return <p role="status" className="none">Nenhum comando com “{query}”. Tente outra palavra, como apagar, linha ou copiar.</p>
  return (
    <ul className="results">
      {found.map(r => <li key={r.where + r.key}><kbd>{plain(r.key)}</kbd><div><Text>{r.about}</Text>{r.more && <p><Text>{r.more}</Text></p>}</div><span>{r.where}</span></li>)}
    </ul>
  )
}

/** O cheatsheet: entender como as teclas se combinam, ver cada uma agir e depois treinar com as fichas. */
export function Cheatsheet() {
  const [query, setQuery] = useState('')
  return (
    <Site title="Cheatsheet">
      <main className="page cheat">
        <header>
          <div>
            <h1>Cheatsheet</h1>
            <p>Escolha uma tecla para ver o que ela faz no texto e de onde vem a letra. Quando achar que já sabe, treine com as fichas.</p>
          </div>
          <Link className="go" to="/cheatsheet/treino">Treinar com as fichas</Link>
        </header>
        <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Procurar: apagar, linha, Cmd-D" aria-label="Procurar comandos" />
        {query.trim() ? <Results query={query.trim()} /> : (
          <div className="with-aside">
            <aside aria-label="Nesta página"><ul>{contents.map(([id, title]) => <li key={id}><Link to="/cheatsheet" hash={id} activeProps={{}}>{title}</Link></li>)}</ul></aside>
            <select className="jump" aria-label="Ir para uma parte da página" value="" onChange={e => document.getElementById(e.target.value)?.scrollIntoView()}>
              <option value="" disabled>Ir para…</option>
              {contents.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
            </select>
            <div>
              <section id="monte" className="group"><h2>Monte um comando</h2><p>A maioria dos comandos de edição segue esta ordem. Quem sabe as peças não precisa decorar cada combinação.</p><CommandMap /></section>
              <section id="teclado" className="group"><h2>Onde fica cada tecla</h2><p>Escolha uma tecla para ler a função dela no modo Normal. As acesas são das lições que você já concluiu.</p><Keyboard /></section>
              {groups.map(g => <Commands key={g.id} group={g} />)}
              <div className="tables">{others.slice(0, 2).map(s => <Table key={s.title} {...s} />)}</div>
              <Table {...vscode} wide />
              <Table {...others[2]} />
              <p className="after"><Link className="more" to="/cheatsheet/treino">Treinar com as fichas <Icon name="arrow" /></Link></p>
            </div>
          </div>
        )}
      </main>
      {/* Só no papel: tudo em uma folha A4. */}
      <div className="paper">
        <h1>Cheatsheet de Vim</h1>
        <div>{sheet.map(s => <section key={s.title}><h2><Text>{s.title}</Text></h2><dl>{s.rows.map(r => <div key={r.key}><dt>{plain(r.key)}</dt><dd><Text>{r.about}</Text></dd></div>)}</dl></section>)}</div>
      </div>
    </Site>
  )
}
