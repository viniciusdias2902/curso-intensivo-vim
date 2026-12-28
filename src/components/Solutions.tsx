import { plural } from '../core/format'
import type { Change, Comparison, Piece } from '../core/solution'
import { Keycaps } from './Text'

/** Comandos além deste limite viram reticências. */
const MOST = 40

const Keys = ({ list, most = MOST }: { list: Piece[]; most?: number }) => (
  <>
    {list.slice(0, most).map((p, i) => (
      <span key={i} className={p.only ? 'cmd only' : 'cmd'}><Keycaps keys={p.keys} />{p.times > 1 && <small>×{p.times}</small>}</span>
    ))}
    {list.length > most && <span className="more">…</span>}
  </>
)

function Note({ c }: { c: Change }) {
  const n = plural(Math.abs(c.saved), 'tecla', 'teclas')
  if (!c.ref.length) return <li>A referência não usa <Keys list={c.mine} most={8} /></li>
  if (!c.mine.length) return <li>A referência também usa <Keys list={c.ref} most={8} /></li>
  return (
    <li>
      No lugar de <Keys list={c.mine} most={8} /> a referência usa <Keys list={c.ref} most={8} />
      ({c.saved > 0 ? `${n} a menos` : c.saved < 0 ? `${n} a mais` : 'mesmo número de teclas'})
    </li>
  )
}

/** A solução da pessoa e a de referência, com o que muda de uma para a outra. */
export function Solutions({ c }: { c: Comparison }) {
  if (c.same) return <dl className="solutions"><dt>Sua solução</dt><dd><Keys list={c.mine} /></dd></dl>
  // Se nada coincide, a lista de diferenças só repetiria as duas soluções.
  const all = c.changes.length === 1 && c.mine.every(p => p.only) && c.ref.every(p => p.only)
  const notes = all ? [] : c.changes.length > 3 ? [...c.changes].sort((a, b) => Math.abs(b.saved) - Math.abs(a.saved)).slice(0, 3) : c.changes
  return (
    <>
      <dl className="solutions">
        <dt>Sua solução</dt><dd className="mine"><Keys list={c.mine} /></dd>
        <dt>Referência</dt><dd className="ref"><Keys list={c.ref} /></dd>
      </dl>
      {notes.length > 0 && <ul className="notes">{notes.map((n, i) => <Note key={i} c={n} />)}</ul>}
    </>
  )
}
