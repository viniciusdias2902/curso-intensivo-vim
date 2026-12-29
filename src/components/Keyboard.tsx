import { tr } from '../core/lang'
import { Link } from '@tanstack/react-router'
import { useSelector } from '@tanstack/react-store'
import { useState, type KeyboardEvent } from 'react'
import { lessonDone, lessons } from '../content/course'
import { groups } from '../content/comandos'
import { plain, rows, type Cap } from '../content/keyboard'
import { progress } from '../core/progress'
import { Text } from './Text'

const known = () => new Set(lessons.filter(lessonDone).map(l => l.id))
const caps = rows.flat().flatMap(k => [k.low, k.up]).filter((c): c is Cap => !!c?.[2])
/** Quantas teclas as lições concluídas já ensinaram. */
export const learned = () => { const k = known(); return { done: caps.filter(c => k.has(c[3])).length, all: caps.length } }

const commands = groups.flatMap(g => g.commands)
/** O comando da tecla. Quando ela só abre um comando maior, como o g, vale o primeiro deles. */
export const about = (key: string) => commands.find(c => c.key === key) ?? commands.find(c => c.key.startsWith(key))

const has = (y: number, x: number) => rows[y]?.[x] && [rows[y][x].low, rows[y][x].up].some(c => c?.[2])

/** As setas andam entre as teclas. Assim o teclado inteiro é uma parada só do Tab. */
function walk(e: KeyboardEvent<HTMLElement>, y: number, x: number, go: (y: number, x: number) => void) {
  const step = ({ ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] } as Record<string, [number, number]>)[e.key]
  if (!step) return
  e.preventDefault()
  do { y += step[0]; x += step[1] } while (rows[y]?.[x] && !has(y, x))
  if (!has(y, x)) return
  go(y, x)
  ;(e.currentTarget.closest('.keyboard')!.children[y].children[x] as HTMLElement).focus()
}

/** O teclado com a função de cada tecla no modo Normal. */
export function Keyboard() {
  useSelector(progress, p => p.done)
  const [[line, col], pick] = useState([1, 1]), chosen = rows[line][col]
  const lessonsDone = known(), lit = (c: Cap | null) => !!c && lessonsDone.has(c[3])
  return (
    <>
    <div className="keyboard" role="group" aria-label={tr('Teclado. As teclas já aprendidas estão acesas.', 'Keyboard. The keys you have learned are lit.')}>
      {rows.map((row, y) => (
        <div key={y}>
          {row.map(({ low, up }, x) => {
            const main = low ?? (up?.[1] ? up : null)
            const here = y === line && x === col, on = lit(low) || lit(up)
            return (
              <button key={x} className={on ? 'cap on' : 'cap'} disabled={!has(y, x)} aria-pressed={here} tabIndex={here ? 0 : -1}
                aria-label={[low, up].filter(c => c?.[2]).map(c => c![0]).join(tr(' e ', ' and ')) || plain[y][x]}
                onClick={() => pick([y, x])} onFocus={() => pick([y, x])} onKeyDown={e => walk(e, y, x, (y, x) => pick([y, x]))}>
                <b>{main?.[0] ?? plain[y][x]}{low && up && <small>{up[0]}</small>}</b>
                <span>{main?.[1]}</span>
              </button>
            )
          })}
        </div>
      ))}
    </div>
    <div className="meaning" aria-live="polite">
      {[chosen.low, chosen.up].filter(c => !!c?.[2]).map(c => {
        const [key, , , lesson] = c!, command = about(key)
        return <p key={key}><kbd>{command?.key ?? key}</kbd> {command?.does} <span><Text>{command?.why ?? ''}</Text> <Link to="/licao/$id" params={{ id: lesson }}>{tr('Lição', 'Lesson')} {lesson.replace('-', '.')}</Link></span></p>
      })}
    </div>
    </>
  )
}

/** Só as letras, com as pedidas em destaque. Os símbolos ficam de fora: o lugar deles muda de um teclado para outro. */
export const Letters = ({ find }: { find: string }) => (
  <div className="keyboard small" aria-hidden="true">
    {plain.slice(1).map(row => <div key={row}>{[...row].filter(c => /[a-z]/.test(c)).map(c => <div key={c} className={find.includes(c) ? 'cap on' : 'cap'}><b>{c}</b></div>)}</div>)}
  </div>
)
