import { tr } from '../core/lang'
import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useModal, type Modal } from '../app/ui'

const ROWS = 12

/** O buscador de arquivos e de texto. */
export function Picker() {
  const modal = useModal()
  return modal?.kind === 'pick' ? <Open key={modal.title} {...modal} /> : null
}

function Open({ title, source, end }: Extract<Modal, { kind: 'pick' }>) {
  const input = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState(''), [at, setAt] = useState(0)
  const items = useMemo(() => source(query), [source, query])
  useLayoutEffect(() => input.current!.focus(), [])
  const move = (by: number) => setAt(i => Math.max(0, Math.min(i + by, items.length - 1)))
  const top = Math.max(0, Math.min(at - 5, items.length - ROWS))
  return (
    <div className="picker" id="picker">
      <label htmlFor="pick-in">{title}</label>
      <input id="pick-in" ref={input} value={query} autoComplete="off" spellCheck={false}
        onChange={e => { setQuery(e.target.value); setAt(0) }}
        onKeyDown={e => {
          const c = e.ctrlKey ? e.key : ''
          const act = e.key === 'Enter' ? () => end(items[at] ?? null)
            : e.key === 'Escape' ? () => end(null)
            : e.key === 'ArrowDown' || c === 'j' || c === 'n' ? () => move(1)
            : e.key === 'ArrowUp' || c === 'k' || c === 'p' ? () => move(-1) : null
          if (act) { e.preventDefault(); act() }
        }} />
      <ol>
        {items.slice(top, top + ROWS).map((p, i) => (
          <li key={i + top} className={i + top === at ? 'sel' : ''}><span>{p.label}</span><small>{p.detail}</small></li>
        ))}
        {!items.length && <li className="none">{query.length < 2 ? tr('Digite ao menos duas letras', 'Type at least two letters') : tr('Nada encontrado', 'Nothing found')}</li>}
      </ol>
      <p>{tr('digite para filtrar · Ctrl-j e Ctrl-k escolhem · Enter abre · Esc fecha', 'type to filter · Ctrl-j and Ctrl-k choose · Enter opens · Esc closes')}</p>
    </div>
  )
}
