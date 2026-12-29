import { pace } from '../activities/tide'
import { lessons } from '../content/course'
import { games, golf } from '../content/practice'
import { tokens } from '../core/keys'
import type { Session } from './session'

/** Com ?teste na URL, os testes no navegador enxergam o estado por window.curso. */
export function expose(s: Session) {
  if (!new URLSearchParams(location.search).has('teste')) return
  const current = () => (s.activity as any)?.current as { at: number; keys: number; done?: boolean; ex: { id: string; sol: string } } | undefined
  Object.assign(window, { curso: {
    lessons, games, golf, tokens, pace,
    go: (path: string) => s.go(path),
    start: (i: number) => { (s.activity as any).open(i); s.focus('edit') },
    state: () => ({
      name: s.page?.name, path: location.hash.slice(1) || '/', active: s.active, over: s.activity?.over,
      text: s.workspace?.cur.view.state.doc.toString(), at: current()?.at, keys: current()?.keys, id: current()?.ex.id, sol: current()?.ex.sol, done: current()?.done,
    }),
  } })
}
