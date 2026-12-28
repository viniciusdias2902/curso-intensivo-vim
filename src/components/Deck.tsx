import { Link } from '@tanstack/react-router'
import { useSelector } from '@tanstack/react-store'
import { useLayoutEffect, useRef, useState } from 'react'
import { groups } from '../content/comandos'
import { progress, recordCard, resetCards } from '../core/progress'
import { Card } from './Cheatsheet'
import { Code, resultOf } from './Effect'
import { split } from '../core/effect'
import { Letters } from './Keyboard'
import { Site } from './Site'
import { Keycaps } from './Text'

const cards = groups.flatMap(g => g.commands.map(command => ({ id: `${g.id} ${command.key}`, group: g, command })))
const letters = (key: string) => key.replace(/Ctrl-|Esc/g, '').toLowerCase().replace(/[^a-z]/g, '')

/** As fichas: ver o comando, tentar lembrar e só depois conferir. */
export function Deck() {
  const known = useSelector(progress, p => p.cards)
  const [group, setGroup] = useState(''), [open, setOpen] = useState(false)
  // As que a pessoa não lembrou vão para o fim da pilha.
  const [later, setLater] = useState<string[]>([])
  const button = useRef<HTMLButtonElement>(null)
  const pool = cards.filter(c => !group || c.group.id === group), left = pool.filter(c => !(c.id in known))
  const now = left.filter(c => !later.includes(c.id))[0] ?? [...left].sort((a, b) => later.indexOf(a.id) - later.indexOf(b.id))[0]
  // O foco acompanha a ficha: dá para treinar só com Enter e Tab.
  useLayoutEffect(() => button.current?.focus({ preventScroll: true }), [now?.id, open])

  const answer = (ok: boolean) => {
    recordCard(now.id, ok)
    setLater(l => [...l.filter(id => id !== now.id), ...(ok ? [] : [now.id])])
    setOpen(false)
  }
  const { text = '', run, key } = now?.command ?? { key: '' }

  return (
    <Site title="Fichas">
      <main className="page deck">
        <header>
          <div>
            <h1>Fichas</h1>
            <p>Leia o comando e diga para você mesmo o que ele faz. Depois confira. O que você não lembrar volta no fim da pilha.</p>
          </div>
          <label>Assunto<select value={group} onChange={e => { setGroup(e.target.value); setOpen(false) }}>
            <option value="">Todos</option>
            {groups.map(g => <option key={g.id} value={g.id}>{g.title}</option>)}
          </select></label>
        </header>
        <div className="table-top">
          <div className="pile">
            {!now ? (
              <div className="card">
                <strong>Você lembrou de todas</strong>
                <p>São {pool.length} fichas. Volte em alguns dias e refaça para fixar.</p>
                <div className="answers"><button className="go" ref={button} onClick={() => { resetCards(pool.map(c => c.id)); setLater([]) }}>Recomeçar</button><Link className="go quiet" to="/cheatsheet">Ver o cheatsheet</Link></div>
              </div>
            ) : open ? (
              <div className="open"><Card group={now.group.id} command={now.command} /><div className="answers"><button className="go" ref={button} onClick={() => answer(true)}>Lembrei</button><button className="go quiet" onClick={() => answer(false)}>Não lembrei</button></div></div>
            ) : (
              <div className="card">
                <strong className="command">{key}</strong>
                <p>O que este comando faz?</p>
                {text && resultOf(now.id) && <div className="effect">{run && run !== key && <p className="ran">Teclas: <Keycaps sol={run} /></p>}<Code lines={split(text).text.split('\n')} marks={[]} cursor={split(text).at} /></div>}
                <div className="answers"><button className="go" ref={button} onClick={() => setOpen(true)}>Mostrar a resposta</button></div>
              </div>
            )}
          </div>
          <div className="beside">
            {now && <><p><b>{now.group.title}</b></p>{letters(key) && <Letters find={letters(key)} />}</>}
            <progress max={pool.length} value={pool.length - left.length} aria-label="Fichas lembradas" />
            <p>{pool.length - left.length} de {pool.length} lembradas</p>
          </div>
        </div>
      </main>
    </Site>
  )
}
