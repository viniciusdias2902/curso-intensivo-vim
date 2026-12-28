import type { CSSProperties } from 'react'
import type { Command } from '../content/comandos'
import effects from '../content/efeitos.json'
import { changes, split, type Point, type Shown } from '../core/effect'
import { Keycaps } from './Text'

const results = effects as unknown as Record<string, { text?: string; at?: Point; from?: Point; to?: Point }>
export const resultOf = (id: string) => results[id]

/** Um trecho de código com um pedaço marcado e o cursor. Com `from`, o cursor sai de lá e desliza até o lugar. */
export function Code({ lines, marks, cursor, from, tone, label }: Shown & { from?: Point; tone?: 'cut' | 'new'; label?: string }) {
  const at = cursor && { '--row': cursor[0], '--col': cursor[1], '--row0': (from ?? cursor)[0], '--col0': (from ?? cursor)[1] } as CSSProperties
  return (
    <figure className="snippet">
      {label && <figcaption>{label}</figcaption>}
      <div className="lines">
        {lines.map((l, i) => {
          const m = marks[i]
          return <div key={i}>{m ? <>{l.slice(0, m[0])}<mark className={tone}>{l.slice(m[0], m[1]) || ' '}</mark>{l.slice(m[1])}</> : l || ' '}</div>
        })}
        {from && <i className="was" style={at} />}
        {at && <i className={from ? 'cursor moves' : 'cursor'} data-letter={lines[cursor[0]]?.[cursor[1]] ?? ' '} style={at} />}
      </div>
    </figure>
  )
}

/** O comando agindo no texto. O resultado vem de efeitos.json, gravado pelo Neovim. */
export function Effect({ id, command }: { id: string; command: Command }) {
  const done = resultOf(id)
  if (!command.text || !done?.text) return null
  const { text, at } = split(command.text)
  const keys = command.run && command.run !== command.key && <p className="ran">No exemplo: <Keycaps sol={command.run} /></p>
  if (done.text === text) {
    const lines = text.split('\n')
    return <div className="effect" key={id}>{keys}<Code lines={lines} marks={lines.map(() => null)} from={at} cursor={done.at} /></div>
  }
  const [before, after] = changes(text, done.text)
  return (
    <div className="effect" key={id}>
      {keys}
      <Code {...before} cursor={at} tone="cut" label="antes" />
      <Code {...after} cursor={done.at} tone="new" label="depois" />
    </div>
  )
}
