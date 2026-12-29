import { tr } from '../core/lang'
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
  const n = plural(Math.abs(c.saved), tr('tecla', 'key'), tr('teclas', 'keys'))
  if (!c.ref.length) return <li>{tr('A referência não usa', 'The reference does not use')} <Keys list={c.mine} most={8} /></li>
  if (!c.mine.length) return <li>{tr('A referência também usa', 'The reference also uses')} <Keys list={c.ref} most={8} /></li>
  return (
    <li>
      {tr('No lugar de', 'Instead of')} <Keys list={c.mine} most={8} /> {tr('a referência usa', 'the reference uses')} <Keys list={c.ref} most={8} />
      ({c.saved > 0 ? tr(`${n} a menos`, `${n} fewer`) : c.saved < 0 ? tr(`${n} a mais`, `${n} more`) : tr('mesmo número de teclas', 'same number of keys')})
    </li>
  )
}

/** A solução da pessoa e a de referência, com o que muda de uma para a outra. */
export function Solutions({ c }: { c: Comparison }) {
  if (c.same) return <dl className="solutions"><dt>{tr('Sua solução', 'Your solution')}</dt><dd><Keys list={c.mine} /></dd></dl>
  // Se nada coincide, a lista de diferenças só repetiria as duas soluções.
  const all = c.changes.length === 1 && c.mine.every(p => p.only) && c.ref.every(p => p.only)
  // Quem gastou menos teclas só precisa ver onde economizou.
  const won = c.changes.reduce((n, d) => n + d.saved, 0) < 0
  const notes = all ? [] : won ? c.changes.filter(d => d.saved < 0 && d.mine.length && d.ref.length) : c.changes.length > 3 ? [...c.changes].sort((a, b) => Math.abs(b.saved) - Math.abs(a.saved)).slice(0, 3) : c.changes
  return (
    <>
      <dl className="solutions">
        <dt>{tr('Sua solução', 'Your solution')}</dt><dd className="mine"><Keys list={c.mine} /></dd>
        <dt>{tr('Referência', 'Reference')}</dt><dd className="ref"><Keys list={c.ref} /></dd>
      </dl>
      {notes.length > 0 && <ul className="notes">{notes.map((n, i) => <Note key={i} c={n} />)}</ul>}
    </>
  )
}
