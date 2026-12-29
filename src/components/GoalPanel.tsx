import { tr } from '../core/lang'
import { useUi } from '../app/ui'
import { Tokens } from './Tokens'

/** “{tr('Deixe assim', 'Make it look like this')}”: o texto-alvo, com o que ainda falta em destaque. */
export function GoalPanel() {
  const goal = useUi(s => s.panel?.goal)
  if (!goal) return null
  return (
    <section className="target" id="target">
      <h2>{tr('Deixe assim', 'Make it look like this')}</h2>
      <div>
        {goal.map((r, i) => {
          if (!r) return <div key={i} className="gap">⋯</div>
          const [a, b] = r.mark ?? [0, 0]
          return (
            <div key={i} className={r.diff ? 'diff' : ''}>
              <i>{r.n}</i>
              <code>{r.mark ? <><Tokens {...r} to={a} /><mark>{r.text.slice(a, b)}</mark><Tokens {...r} from={b} /></> : r.text ? <Tokens {...r} /> : ' '}</code>
            </div>
          )
        })}
      </div>
    </section>
  )
}
