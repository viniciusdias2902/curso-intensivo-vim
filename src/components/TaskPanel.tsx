import { tr } from '../core/lang'
import { useContext } from 'react'
import { useUi } from '../app/ui'
import { SessionContext } from './SessionContext'
import { Solutions } from './Solutions'
import { Keycaps, Text } from './Text'

/** O enunciado, a contagem e a lista de tarefas. Serve a qualquer atividade. */
export function TaskPanel() {
  const session = useContext(SessionContext), p = useUi(s => s.panel)
  if (!p) return null
  return (
    <div className={p.done ? 'task done' : 'task'} id="task">
      <div className="top" aria-live="polite">
        <h1><Text>{p.title}</Text></h1>
        {p.count && <span className="count">{p.count}</span>}
      </div>
      {p.lines?.map((l, i) => <p key={i} className={l.tone}><Text>{l.text}</Text> {l.keys && <Keycaps sol={l.keys} />}</p>)}
      {p.solutions && <Solutions c={p.solutions} />}
      {p.meter && (
        <p className="meter" role="img" aria-label={`${p.meter[0]} ${tr('de', 'of')} ${p.meter[1]}`}>
          {Array.from({ length: p.meter[1] }, (_, i) => <i key={i} className={i < p.meter![0] ? 'on' : ''} />)}
        </p>
      )}
      {p.actions && (
        <p className="nav">
          {p.actions.map(a => (
            <button key={a.do} data-do={a.do} onMouseDown={e => e.preventDefault()} onClick={() => session?.run(a.do)}>
              {a.keys.map(k => <kbd key={k}>{k} </kbd>)}{a.label}
            </button>
          ))}
        </p>
      )}
      {p.tasks && <ol id="tasks">{p.tasks.map((t, i) => <li key={i} className={t.state}><Text>{t.text}</Text></li>)}</ol>}
    </div>
  )
}
