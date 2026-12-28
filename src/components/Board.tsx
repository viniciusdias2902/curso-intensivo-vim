import { useSelector } from '@tanstack/react-store'
import { lessonDone, lessons } from '../content/course'
import { plain, rows, type Cap } from '../content/keyboard'
import { progress } from '../core/progress'

/** O teclado com a função de cada tecla. As teclas acendem com as lições concluídas. */
export function Board() {
  useSelector(progress, p => p.done)
  const known = new Set(lessons.filter(lessonDone).map(l => l.id))
  const lit = (c: Cap | null) => !!c && known.has(c[3])
  const legend = (c: Cap, side: string) => <b className={`${side} k-${c[2]} ${lit(c) ? 'lit' : ''}`}>{c[0]}</b>
  return (
    <aside className="board" id="board">
      <div className="keys" role="img" aria-label="Teclado com a função de cada tecla no modo Normal">
        {rows.map((row, y) => (
          <div key={y} className={`krow r${y}`}>
            {row.map(({ low, up }, x) => {
              const label = (low ?? up)?.[1]
              return (
                <div key={x} className={lit(low) || lit(up) ? 'cap on' : 'cap'}>
                  {low ? legend(low, 'lo') : !label && <b className="lo">{plain[y][x]}</b>}
                  {up && label && legend(up, 'up')}
                  <span>{label}</span>
                </div>
              )
            })}
          </div>
        ))}
      </div>
      <ul className="legend">
        <li className="k-move">movimento</li><li className="k-verb">operador</li><li className="k-ins">inserir</li><li className="k-edit">editar</li><li className="k-find">buscar</li>
      </ul>
      <p>Função de cada tecla no modo Normal. As teclas acendem conforme você conclui as lições.</p>
    </aside>
  )
}
